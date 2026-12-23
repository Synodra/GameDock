<script setup>
import GameDockNav from './components/GameDockNav.vue';
</script>

<template>
  <div class="min-h-screen bg-canvas font-sans text-ink antialiased">
    <GameDockNav />
    <router-view />
  </div>
</template>