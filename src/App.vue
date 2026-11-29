<script setup>
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
import AppHeader from './components/AppHeader.vue';
import AppFooter from './components/AppFooter.vue';
import { useCatalogStore } from './stores/catalog.js';
import { storageMessage } from './stores/persistence.js';
const route = useRoute();
const catalog = useCatalogStore();
const { isLoading, error } = storeToRefs(catalog);
onMounted(() => catalog.load());
</script>

<template>
  <div class="page" :class="{ 'page--with-sidebar': route.name === 'home' }">
    <a class="page__skip-link" href="#main-content">Перейти к содержимому</a>
    <AppHeader />
    <main id="main-content" class="page__content content" tabindex="-1">
      <p v-if="storageMessage" class="request-status request-status--error" role="alert">{{ storageMessage }}</p>
      <p v-if="isLoading" class="request-status" role="status">Загрузка галереи…</p>
      <div v-if="error" class="request-panel" role="alert">
        <p class="request-status request-status--error">{{ error }}</p>
        <button class="bid-form__button" :disabled="isLoading" @click="catalog.load(true)">Повторить загрузку</button>
      </div>
      <RouterView />
    </main>
    <aside v-if="route.name === 'home'" class="page__sidebar notice">
      <h2 class="notice__title">Тестовый кошелёк</h2>
      <p>Комиссия площадки — 2,5%. Используются учебные средства, без подключения настоящего криптокошелька.</p>
    </aside>
    <AppFooter />
  </div>
</template>
