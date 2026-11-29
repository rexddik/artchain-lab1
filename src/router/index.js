import { createRouter, createWebHistory } from 'vue-router';

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: () => import('../views/HomeView.vue'), meta: { title: 'Главная' } },
    { path: '/catalog', name: 'catalog', component: () => import('../views/CatalogView.vue'), meta: { title: 'Каталог работ' } },
    { path: '/nft/:id', alias: '/item/:id', name: 'detail', component: () => import('../views/DetailView.vue'), meta: { title: 'Карточка NFT' } },
    { path: '/collection', name: 'collection', component: () => import('../views/CollectionView.vue'), meta: { title: 'Моя коллекция' } },
    { path: '/checkout', name: 'checkout', component: () => import('../views/CheckoutView.vue'), meta: { title: 'Сделать ставку' } },
    // Старые адреса сохранены для закладок предыдущих лабораторных.
    { path: '/index.html', redirect: '/' },
    { path: '/catalog.html', redirect: to => ({ path: '/catalog', hash: to.hash }) },
    { path: '/collection.html', redirect: '/collection' },
    { path: '/checkout.html', redirect: to => ({ path: '/checkout', query: to.query }) },
    { path: '/detail.html', redirect: to => to.query.id ? { name: 'detail', params: { id: String(to.query.id) } } : '/catalog' },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: () => import('../views/NotFoundView.vue'), meta: { title: 'Страница не найдена' } }
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return { el: to.hash, top: 16 };
    return { top: 0 };
  }
});
