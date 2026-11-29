import { ref } from 'vue';
import { useCatalogStore } from './catalog.js';
import { useCollectionStore } from './collection.js';
import { useWalletStore } from './wallet.js';
import { currencies } from '../model.js';

export const storageMessage = ref('');
export function configurePersistence(pinia) {
  const catalog = useCatalogStore(pinia), collection = useCollectionStore(pinia), wallet = useWalletStore(pinia);
  const restore = (key, apply) => {
    try { const value = localStorage.getItem(key); if (value !== null) apply(JSON.parse(value)); }
    catch { storageMessage.value = 'Не удалось восстановить часть сохранённых настроек. Используются начальные значения.'; }
  };
  restore('artchain.watchlist.v1', value => {
    if (!Array.isArray(value) || !value.every(id => typeof id === 'string')) throw new Error();
    collection.ids = [...new Set(value)];
  });
  restore('artchain.filters.v1', value => {
    if (!value || typeof value !== 'object') throw new Error();
    catalog.filters = {
      search: typeof value.search === 'string' ? value.search.slice(0, 120) : '',
      network: ['all', ...Object.keys(currencies)].includes(value.network) ? value.network : 'all',
      sort: ['default', 'price-asc', 'price-desc', 'bids-asc', 'bids-desc'].includes(value.sort) ? value.sort : 'default',
      onlyActive: value.onlyActive === true
    };
  });
  restore('artchain.wallet.v1', value => {
    if (!value || !Object.keys(currencies).every(network => Number.isFinite(value.balances?.[network]) && value.balances[network] >= 0)
      || !Array.isArray(value.tokenIds) || !value.tokenIds.every(id => typeof id === 'string')
      || !Array.isArray(value.activeBids) || !value.activeBids.every(bid => bid && typeof bid.nftId === 'string'
        && typeof bid.id === 'string' && Object.hasOwn(currencies, bid.network) && Number.isFinite(bid.amount) && bid.amount > 0
        && Number.isFinite(bid.fee) && bid.fee >= 0 && Number.isFinite(bid.total) && bid.total >= bid.amount)) throw new Error();
    wallet.balances = Object.fromEntries(Object.keys(currencies).map(network => [network, value.balances[network]]));
    wallet.activeBids = value.activeBids;
    wallet.tokenIds = [...new Set(value.tokenIds)];
  });
  const save = (key, data) => {
    try { localStorage.setItem(key, JSON.stringify(data)); }
    catch { storageMessage.value = 'Браузер не разрешил сохранить данные. Они могут потеряться после закрытия страницы.'; }
  };
  collection.$subscribe((mutation, state) => save('artchain.watchlist.v1', state.ids), { detached: true, flush: 'sync' });
  catalog.$subscribe((mutation, state) => save('artchain.filters.v1', state.filters), { detached: true });
  wallet.$subscribe((mutation, state) => save('artchain.wallet.v1', {
    balances: state.balances, activeBids: state.activeBids, tokenIds: state.tokenIds
  }), { detached: true, flush: 'sync' });
}
