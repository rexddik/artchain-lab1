import { defineStore } from 'pinia';
import { useCatalogStore } from './catalog.js';
import { currencies } from '../model.js';

export const useCollectionStore = defineStore('collection', {
  state: () => ({ ids: [] }),
  getters: {
    items: state => useCatalogStore().items.filter(item => state.ids.includes(item.id)),
    totalCount() { return this.items.length; },
    totals() {
      return Object.entries(currencies).map(([network, currency]) => ({
        network, currency, amount: this.items.filter(item => item.network === network).reduce((sum, item) => sum + item.currentBid, 0)
      })).filter(total => this.items.some(item => item.network === total.network));
    }
  },
  actions: {
    addItem(id) {
      id = String(id);
      if (useCatalogStore().getById(id) && !this.ids.includes(id)) this.ids.push(id);
    },
    removeItem(id) { this.ids = this.ids.filter(value => value !== String(id)); },
    toggleWatchlist(id) { this.ids.includes(String(id)) ? this.removeItem(id) : this.addItem(id); },
    clearCollection() { this.ids = []; }
  }
});
