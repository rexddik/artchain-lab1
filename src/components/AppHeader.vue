<script setup>
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
const route = useRoute();
import { computed } from 'vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useCollectionStore } from '../stores/collection.js';
import { useWalletStore } from '../stores/wallet.js';
const catalog = useCatalogStore();
const { totalCount } = storeToRefs(useCollectionStore());
const { assetTotals } = storeToRefs(useWalletStore());
const detailTarget = computed(() => catalog.items[0] ? { name: 'detail', params: { id: catalog.items[0].id } } : { name: 'catalog' });
const format = value => new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 8 }).format(value);
</script>

<template>
  <header class="page__header header">
    <h1 class="header__title">ArtChain</h1>
    <div class="header__text">
      <p>Маркетплейс цифрового искусства и NFT-токенов</p>
      <p>Отслеживаемых NFT: <strong>{{ totalCount }}</strong></p>
      <p>Доступный тестовый баланс: <span v-for="(total, index) in assetTotals" :key="total.network">{{ index ? ' · ' : '' }}{{ format(total.free) }} {{ total.currency }}</span></p>
    </div>
  </header>
  <nav class="page__menu menu" aria-label="Основная навигация">
    <ul class="menu__list">
      <li class="menu__item"><RouterLink to="/" class="menu__link" exact-active-class="menu__link--active">Главная</RouterLink></li>
      <li class="menu__item"><RouterLink to="/catalog" class="menu__link" exact-active-class="menu__link--active">Каталог работ</RouterLink></li>
      <li class="menu__item"><RouterLink :to="detailTarget" class="menu__link" :class="{ 'menu__link--active': route.name === 'detail' }" active-class="menu__link--active">Карточка работы</RouterLink></li>
      <li class="menu__item"><RouterLink to="/collection" class="menu__link" exact-active-class="menu__link--active">Моя коллекция</RouterLink></li>
      <li class="menu__item"><RouterLink to="/checkout" class="menu__link" exact-active-class="menu__link--active">Сделать ставку</RouterLink></li>
    </ul>
  </nav>
</template>

<style lang="scss" scoped>
.header { padding: 32px; background: #4935a2; color: #fff; }
.header__title { margin: 0 0 8px; font-size: 30px; }
.header__text p { margin: 4px 0; }
@media (min-width: 1200px) {
  .header { display: flex; justify-content: space-between; align-items: center; gap: 24px; }
  .header__title { margin: 0; }
  .header__text { max-width: 80%; text-align: right; }
}
</style>
