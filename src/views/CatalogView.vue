<script setup>
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRouter } from 'vue-router';
import FilterBar from '../components/FilterBar.vue';
import ItemList from '../components/ItemList.vue';
import WatchlistPanel from '../components/WatchlistPanel.vue';
import PublishForm from '../components/PublishForm.vue';
import PageSection from '../components/PageSection.vue';
import BaseButton from '../components/BaseButton.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useCollectionStore } from '../stores/collection.js';
import { useWalletStore } from '../stores/wallet.js';
const router = useRouter();
const catalog = useCatalogStore(), collection = useCollectionStore();
const { items, filteredItems, filters, isLoading, error, publishBusy, publishStatus, publishError } = storeToRefs(catalog);
const { ids, items: watchedItems, totalCount, totals } = storeToRefs(collection);
const { busy } = storeToRefs(useWalletStore());
const collectionOpen = ref(false);
const bid = id => router.push({ name: 'checkout', query: { nftId: id } });
</script>

<template>
  <h2 class="content__title">Каталог цифровых работ</h2>
  <p>Работы, выставленные на продажу и аукционы.</p>
  <p><RouterLink :to="{ name: 'catalog', hash: '#publish' }" class="bid-form__button">Опубликовать NFT</RouterLink></p>
  <FilterBar :model-value="filters" @update:model-value="catalog.updateFilters" @reset="catalog.resetFilters" />
  <p role="status" aria-live="polite">Найдено работ: {{ filteredItems.length }} из {{ items.length }}</p>
  <BaseButton variant="secondary" :aria-expanded="collectionOpen" aria-controls="catalog-watchlist" @click="collectionOpen = !collectionOpen">{{ collectionOpen ? 'Скрыть отслеживаемые' : `Показать отслеживаемые (${totalCount})` }}</BaseButton>
  <div v-show="collectionOpen" id="catalog-watchlist">
    <WatchlistPanel :items="watchedItems" :totals="totals" :busy="busy" @place-bid="bid"
      @toggle-watchlist="collection.toggleWatchlist" @clear="collection.clearCollection" />
  </div>
  <ItemList v-if="!isLoading && !error" :items="filteredItems" :watchlist="ids" :busy="busy" @place-bid="bid"
    @toggle-watchlist="collection.toggleWatchlist" @reset="catalog.resetFilters" />
  <PageSection id="publish" :busy="publishBusy">
    <template #header><h2>Публикация собственного NFT</h2></template>
    <p>Заполните все поля. Работа сохранится на сервере и появится в каталоге.</p>
    <PublishForm :busy="publishBusy || isLoading" :status="publishStatus" :has-error="publishError" @submit="catalog.publish" />
    <template #footer><RouterLink :to="{ name: 'catalog', hash: '#catalog-container' }">К началу каталога</RouterLink></template>
  </PageSection>
</template>
