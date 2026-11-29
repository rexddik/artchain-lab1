<script setup>
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import WatchlistPanel from '../components/WatchlistPanel.vue';
import { useCollectionStore } from '../stores/collection.js';
import { useWalletStore } from '../stores/wallet.js';
import { useCatalogStore } from '../stores/catalog.js';
const router = useRouter();
const collection = useCollectionStore(), wallet = useWalletStore(), catalog = useCatalogStore();
const { items, totals } = storeToRefs(collection);
const { assetTotals, activeBids, tokens, busy } = storeToRefs(wallet);
const bid = id => router.push({ name: 'checkout', query: { nftId: id } });
const format = value => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 8 }).format(value);
</script>

<template>
  <h2 class="content__title">Моя коллекция и тестовый кошелёк</h2>
  <div class="table-scroll" role="region" aria-label="Баланс тестового кошелька" tabindex="0">
    <table class="data-table"><caption>Тестовые активы по сетям</caption><thead><tr><th scope="col">Валюта</th><th scope="col">Доступно</th><th scope="col">Зарезервировано с комиссией</th><th scope="col">Всего</th></tr></thead>
      <tbody><tr v-for="total in assetTotals" :key="total.network"><td>{{ total.currency }}</td><td>{{ format(total.free) }}</td><td>{{ format(total.reserved) }}</td><td>{{ format(total.amount) }}</td></tr></tbody>
    </table>
  </div>
  <h3>Ваши активные ставки</h3>
  <div v-if="activeBids.length" class="table-scroll" role="region" aria-label="Ваши активные ставки" tabindex="0">
    <table class="data-table"><thead><tr><th scope="col">NFT</th><th scope="col">Ставка</th><th scope="col">Комиссия</th></tr></thead>
      <tbody><tr v-for="entry in activeBids" :key="entry.nftId"><td><RouterLink :to="{ name: 'detail', params: { id: entry.nftId } }">{{ catalog.getById(entry.nftId)?.title || entry.nftId }}</RouterLink></td><td>{{ entry.amount }} {{ entry.currency }}</td><td>{{ entry.fee }} {{ entry.currency }}</td></tr></tbody>
    </table>
  </div>
  <p v-else>Вы пока не размещали ставки с этого тестового кошелька.</p>
  <p>NFT с вашими ставками: {{ tokens.length }}. Участие в аукционе не означает приобретение токена.</p>
  <WatchlistPanel :items="items" :totals="totals" :busy="busy" @place-bid="bid"
    @toggle-watchlist="collection.toggleWatchlist" @clear="collection.clearCollection" />
  <RouterLink to="/catalog">Вернуться в каталог</RouterLink>
</template>
