<script setup>
import { computed, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import BidForm from '../components/BidForm.vue';
import { useCatalogStore } from '../stores/catalog.js';
import { useWalletStore } from '../stores/wallet.js';
const route = useRoute(), router = useRouter();
const catalog = useCatalogStore(), wallet = useWalletStore();
const { items, isLoading, error } = storeToRefs(catalog);
const { busy, status, hasError, balances, activeBids } = storeToRefs(wallet);
const selectedId = computed(() => String(route.query.nftId || ''));
const invalidSelection = computed(() => selectedId.value && !isLoading.value && !error.value && !catalog.getById(selectedId.value));
onMounted(() => wallet.clearStatus());
async function submit(fields) {
  if (await wallet.placeBid(fields)) await router.push({ name: 'home' });
}
</script>

<template>
  <h2 class="content__title">Размещение ставки на NFT</h2>
  <p>Сумма ставки и комиссия 2,5% резервируются в тестовом кошельке после подтверждения сервера. Повторная ставка на тот же NFT заменяет предыдущий резерв.</p>
  <p v-if="invalidSelection" role="alert">Выбранный NFT не найден. <RouterLink to="/catalog">Выбрать работу в каталоге</RouterLink></p>
  <BidForm v-else :items="items" :selected-id="selectedId" :busy="busy || isLoading || !!error"
    :status="status" :has-error="hasError" :balances="balances" :active-bids="activeBids" form-id="checkout-bid" @submit="submit" />
  <p><RouterLink to="/collection">Открыть кошелёк и отслеживаемые работы</RouterLink></p>
</template>
