<script setup>
import { useRouter } from 'vue-router';
import BaseButton from '../components/BaseButton.vue';
const router = useRouter();
</script>

<template>
  <h2 class="content__title">404 — страница не найдена</h2>
  <p>Проверьте адрес или вернитесь на главную страницу ArtChain.</p>
  <BaseButton @click="router.push({ name: 'home' })">На главную</BaseButton>
</template>
