import { defineStore } from 'pinia';
import { getNFTs, createNFT, request } from '../api.js';
import { validateNFTs, isNFT, parseAmount, isImagePath } from '../model.js';

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    items: [], bids: [], isLoading: false, error: '', loaded: false,
    historyError: '', isHistoryLoading: false, publishBusy: false,
    publishStatus: '', publishError: false,
    filters: { search: '', network: 'all', sort: 'default', onlyActive: false }
  }),
  getters: {
    getById: state => id => state.items.find(item => item.id === String(id)),
    historyFor: state => id => state.bids.filter(bid => String(bid.nftId) === String(id))
      .slice().sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    popularItems: state => [...state.items].sort((a, b) => b.bidsCount - a.bidsCount).slice(0, 3),
    filteredItems(state) {
      const search = state.filters.search.trim().toLocaleLowerCase('ru-RU');
      const result = state.items.filter(item => (!search || `${item.title} ${item.creator}`.toLocaleLowerCase('ru-RU').includes(search))
        && (state.filters.network === 'all' || item.network === state.filters.network)
        && (!state.filters.onlyActive || item.isAuctionActive));
      const comparators = {
        'price-asc': (a, b) => a.currentBid - b.currentBid,
        'price-desc': (a, b) => b.currentBid - a.currentBid,
        'bids-asc': (a, b) => a.bidsCount - b.bidsCount,
        'bids-desc': (a, b) => b.bidsCount - a.bidsCount
      };
      return comparators[state.filters.sort] ? [...result].sort(comparators[state.filters.sort]) : result;
    }
  },
  actions: {
    async load(force = false) {
      if (this.isLoading || (this.loaded && !force)) return;
      this.isLoading = true; this.error = '';
      try {
        const data = validateNFTs(await getNFTs());
        this.items = data.map(token => ({
          id: String(token.id), title: token.title, creator: token.author.name,
          creatorAvatar: token.author.avatar, network: token.network,
          currentBid: token.price, bidsCount: token.bids,
          isAuctionActive: token.isAuction, imageUrl: token.image,
          category: token.category, tags: [...token.tags]
        }));
        this.loaded = true;
      } catch (error) { this.error = error.message; }
      finally { this.isLoading = false; }
    },
    async loadHistory() {
      if (this.isHistoryLoading) return;
      this.isHistoryLoading = true; this.historyError = '';
      try {
        const data = await request('/bids');
        if (!Array.isArray(data) || !data.every(bid => bid && typeof bid.id === 'string'
          && typeof bid.nftId === 'string' && Number.isFinite(bid.amount)
          && typeof bid.bidder === 'string' && typeof bid.createdAt === 'string')) {
          throw new Error('Сервер вернул некорректную историю ставок.');
        }
        this.bids = data;
      } catch (error) { this.historyError = error.message; }
      finally { this.isHistoryLoading = false; }
    },
    updateFilters(value) { this.filters = { ...value }; },
    resetFilters() { this.filters = { search: '', network: 'all', sort: 'default', onlyActive: false }; },
    async publish(fields) {
      if (this.publishBusy) return;
      this.publishError = false; this.publishStatus = '';
      try {
        const price = parseAmount(fields.price);
        if (!fields.title.trim() || !fields.author.trim() || !isImagePath(fields.image)) throw new Error('Проверьте название, автора и изображение.');
        this.publishBusy = true;
        const saved = await createNFT({ title: fields.title.trim(), author: { name: fields.author.trim() }, price,
          image: fields.image.trim(), network: fields.network, category: fields.category });
        if (!isNFT(saved)) throw new Error('Сервер вернул некорректное подтверждение.');
        await this.load(true);
        this.publishStatus = `NFT «${saved.title}» опубликован на сервере.`;
      } catch (error) { this.publishError = true; this.publishStatus = error.message; }
      finally { this.publishBusy = false; }
    }
  }
});
