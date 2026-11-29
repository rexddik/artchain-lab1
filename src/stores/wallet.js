import { defineStore } from 'pinia';
import { useCatalogStore } from './catalog.js';
import { createBid } from '../api.js';
import { currencies, parseAmount } from '../model.js';

export const initialBalances = () => ({ Ethereum: 10, Polygon: 100, Solana: 20 });
const round = value => Math.round(value * 1e8) / 1e8;
export const useWalletStore = defineStore('wallet', {
  state: () => ({ balances: initialBalances(), activeBids: [], tokenIds: [], busy: false, status: '', hasError: false, notice: '' }),
  getters: {
    tokens: state => useCatalogStore().items.filter(item => state.tokenIds.includes(item.id)),
    assetTotals(state) {
      return Object.entries(currencies).map(([network, currency]) => ({ network, currency,
        free: state.balances[network],
        reserved: round(state.activeBids.filter(bid => bid.network === network).reduce((sum, bid) => sum + bid.total, 0)),
        amount: round(state.balances[network] + state.activeBids.filter(bid => bid.network === network).reduce((sum, bid) => sum + bid.total, 0))
      }));
    }
  },
  actions: {
    clearStatus() { this.status = ''; this.hasError = false; },
    async placeBid(fields) {
      if (this.busy) return false;
      this.clearStatus();
      const catalog = useCatalogStore();
      let token, amount, total, previous, available;
      try {
        token = catalog.getById(fields.nftId);
        if (!token || !token.isAuctionActive) throw new Error('Выберите NFT с активным аукционом.');
        amount = parseAmount(fields.amount);
        if (!fields.bidder.trim()) throw new Error('Введите ваше имя.');
        if (amount <= token.currentBid) throw new Error(`Ставка должна быть больше ${token.currentBid} ${currencies[token.network]}.`);
        total = round(amount + round(amount * 0.025));
        previous = this.activeBids.find(bid => bid.nftId === token.id);
        available = round(this.balances[token.network] + (previous?.total || 0));
        if (total > available) throw new Error(`Недостаточно тестовых средств. Доступно с учётом замены прежней ставки: ${available} ${currencies[token.network]}.`);
      } catch (error) { this.hasError = true; this.status = error.message; return false; }
      this.busy = true;
      try {
        const saved = await createBid({ nftId: token.id, bidder: fields.bidder.trim(), amount });
        if (!saved || saved.nftId !== token.id || saved.amount !== amount || saved.currency !== currencies[token.network]) {
          throw new Error('Не удалось проверить подтверждение ставки. Обновите данные перед повторной отправкой.');
        }
        // Баланс меняется только после успешного подтверждения сервера.
        this.balances[token.network] = round(available - total);
        this.activeBids = [...this.activeBids.filter(bid => bid.nftId !== token.id),
          { ...saved, network: token.network, fee: round(amount * 0.025), total }];
        if (!this.tokenIds.includes(token.id)) this.tokenIds.push(token.id);
        if (!catalog.bids.some(bid => bid.id === saved.id)) catalog.bids.push(saved);
        token.currentBid = amount; token.bidsCount += 1;
        this.status = `Ставка ${amount} ${saved.currency} принята и сохранена на сервере.`;
        this.notice = this.status;
        await Promise.all([catalog.load(true), catalog.loadHistory()]);
        return true;
      } catch (error) {
        this.hasError = true; this.status = error.message;
        await catalog.load(true);
        return false;
      } finally { this.busy = false; }
    }
  }
});
