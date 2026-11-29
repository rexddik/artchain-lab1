import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router/index.js';
import { configurePersistence } from './stores/persistence.js';
import './assets/scss/main.scss';

const pinia = createPinia();
const app = createApp(App);
app.use(pinia);
configurePersistence(pinia);
app.use(router);
router.afterEach(to => { document.title = `${to.meta.title || 'ArtChain'} — ArtChain`; });
router.isReady().then(() => app.mount('#app'));
