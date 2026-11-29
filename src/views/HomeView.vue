<script setup>
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import PageSection from '../components/PageSection.vue';
import ItemList from '../components/ItemList.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useCollectionStore } from '../stores/collection.js';
import { useWalletStore } from '../stores/wallet.js';
const router = useRouter();
const catalog = useCatalogStore(), collection = useCollectionStore(), wallet = useWalletStore();
const { popularItems } = storeToRefs(catalog);
const { ids } = storeToRefs(collection);
const { notice, busy } = storeToRefs(wallet);
const bid = id => router.push({ name: 'checkout', query: { nftId: id } });
</script>

<template>
  <p v-if="notice" class="request-status" role="status" aria-live="polite">{{ notice }}</p>
  <PageSection>
    <template #header><h2 class="section__title">Добро пожаловать в ArtChain</h2></template>
    <p>Просматривайте цифровые работы, отслеживайте NFT и участвуйте в учебных аукционах.</p>
    <RouterLink to="/catalog" class="bid-form__button">Открыть каталог</RouterLink>
  </PageSection>
  <h2>Популярные работы</h2>
  <p>Три NFT с наибольшим количеством ставок.</p>
  <ItemList v-if="popularItems.length" :items="popularItems" :watchlist="ids" :busy="busy"
    @place-bid="bid" @toggle-watchlist="collection.toggleWatchlist" />
</template>
