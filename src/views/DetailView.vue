<script setup>
import { computed, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BaseButton from '../components/BaseButton.vue';
import NetworkBadge from '../components/NetworkBadge.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useCollectionStore } from '../stores/collection.js';
import { useWalletStore } from '../stores/wallet.js';
import { currencies } from '../model.js';
const route = useRoute(), router = useRouter();
const catalog = useCatalogStore(), collection = useCollectionStore();
const { isLoading, error, historyError, isHistoryLoading } = storeToRefs(catalog);
const { ids } = storeToRefs(collection);
const { busy } = storeToRefs(useWalletStore());
const item = computed(() => catalog.getById(route.params.id));
const history = computed(() => catalog.historyFor(route.params.id));
watch(() => route.params.id, () => catalog.loadHistory(), { immediate: true });
function placeBid() { router.push({ name: 'checkout', query: { nftId: item.value.id } }); }
const assetUrl = value => /^https?:/.test(value) ? value : '/' + value.replace(/^\//, '');
const date = value => new Intl.DateTimeFormat('ru-RU', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value));
</script>

<template>
  <article v-if="item" class="nft-detail">
    <h2 class="content__title">«{{ item.title }}»</h2>
    <img class="nft-detail__image" :src="assetUrl(item.imageUrl)" :alt="`Работа «${item.title}»`">
    <dl>
      <dt>Автор</dt><dd>{{ item.creator }}</dd>
      <dt>Блокчейн-сеть</dt><dd><NetworkBadge :network="item.network" /></dd>
      <dt>Категория</dt><dd>{{ item.category }}</dd>
      <dt>Текущая ставка</dt><dd>{{ item.currentBid }} {{ currencies[item.network] }}</dd>
      <dt>Количество ставок</dt><dd>{{ item.bidsCount }}</dd>
      <dt>Статус аукциона</dt><dd>{{ item.isAuctionActive ? 'Активен' : 'Завершён' }}</dd>
      <dt>Теги</dt><dd>{{ item.tags.join(', ') || 'Не указаны' }}</dd>
    </dl>
    <div class="bid-form__text--actions">
      <BaseButton :disabled="!item.isAuctionActive || busy" @click="placeBid">Участвовать в аукционе</BaseButton>
      <BaseButton variant="secondary" :aria-pressed="ids.includes(item.id)" @click="collection.toggleWatchlist(item.id)">{{ ids.includes(item.id) ? 'Убрать из отслеживаемых' : 'Отслеживать' }}</BaseButton>
    </div>
    <h3>История ставок</h3>
    <p v-if="isHistoryLoading" role="status">Загрузка истории…</p>
    <div v-else-if="historyError" role="alert"><p>{{ historyError }}</p><BaseButton variant="secondary" @click="catalog.loadHistory">Повторить загрузку истории</BaseButton></div>
    <div v-else-if="history.length" class="table-scroll" role="region" aria-label="История ставок NFT" tabindex="0">
      <table class="data-table"><thead><tr><th scope="col">Участник</th><th scope="col">Сумма</th><th scope="col">Дата</th></tr></thead>
        <tbody><tr v-for="bid in history" :key="bid.id"><td>{{ bid.bidder }}</td><td>{{ bid.amount }} {{ bid.currency }}</td><td>{{ date(bid.createdAt) }}</td></tr></tbody>
      </table>
    </div>
    <p v-else>Сохранённых записей истории пока нет. Новые ставки появятся здесь после отправки формы.</p>
  </article>
  <div v-else-if="!isLoading && !error" role="alert"><h2>NFT не найден</h2><p>Работы с указанным идентификатором нет в каталоге.</p><RouterLink to="/catalog">Вернуться в каталог</RouterLink></div>
  <p><RouterLink to="/catalog">К каталогу</RouterLink></p>
</template>

<style scoped>
.nft-detail__image { display: block; max-width: 100%; max-height: 70vh; width: auto; height: auto; object-fit: contain; margin: 16px auto; }
dl { display: grid; grid-template-columns: minmax(130px, 1fr) 3fr; gap: 12px; } dt { font-weight: bold; } dd { margin: 0; }
@media (max-width: 550px) { dl { grid-template-columns: 1fr; gap: 6px; } dd { margin-bottom: 12px; } }
</style>
