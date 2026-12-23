<script setup>
import { GAMES } from '../games/registry';
</script>

<template>
  <!-- Global nav: ultra-thin black bar pinned to the top of every page
       (DESIGN.md {component.global-nav}) -->
  <header class="sticky top-0 z-40 bg-surface-black">
    <div
      class="mx-auto flex h-11 w-full max-w-[1440px] items-center justify-between px-4 sm:px-6"
    >
      <router-link
        to="/"
        class="flex items-center gap-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        aria-label="GameDock home"
      >
        <svg class="size-[18px]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="2" />
          <rect x="13" y="3" width="8" height="8" rx="2" />
          <rect x="3" y="13" width="8" height="8" rx="2" />
          <rect x="13" y="13" width="8" height="8" rx="2" />
        </svg>
        <span class="text-xs font-semibold tracking-[-0.01em]">GameDock</span>
      </router-link>
      <nav class="flex items-center gap-5" aria-label="Games">
        <router-link
          v-for="game in GAMES"
          :key="game.id"
          :to="game.path"
          class="text-xs tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
          :class="$route.path === game.path ? 'text-white' : 'text-white/70'"
        >
          {{ game.name }}
        </router-link>
      </nav>
    </div>
  </header>
</template>