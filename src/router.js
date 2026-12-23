import { createRouter, createWebHistory } from 'vue-router';
import { GAMES } from './games/registry';
import Home from './games/Home.vue';

// Routes are generated from the game registry: an entry in
// src/games/registry.ts automatically adds a lazy-loaded route.
const routes = [
  { path: '/', name: 'home', component: Home },
  ...GAMES.map(({ path, name, loader }) => ({ path, name, component: loader })),
];

export const router = createRouter({
  history: createWebHistory(),
  routes,
});