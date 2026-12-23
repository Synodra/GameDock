<script setup lang="ts">
const emit = defineEmits<{
  (e: 'confirm'): void
  (e: 'cancel'): void
}>()
</script>

<template>
  <div
    class="fixed inset-0 z-50 flex items-center justify-center p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="confirm-reset-title"
  >
    <div class="absolute inset-0 bg-black/40 backdrop-blur-md" @click="emit('cancel')"></div>

    <!-- Same dialog chrome as ValueModal: floating card, no shadow (DESIGN.md) -->
    <div class="relative w-full max-w-md rounded-lg bg-canvas p-6">
      <h2 id="confirm-reset-title" class="text-xl font-semibold tracking-display text-ink">
        Start a new game?
      </h2>
      <p class="mt-1 text-sm text-ink-muted-48">Current scores will be lost.</p>

      <button
        type="button"
        class="mt-6 w-full rounded-full bg-primary py-3 text-[15px] font-normal text-white transition-[background-color,transform] duration-150 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        @click="emit('confirm')"
      >
        New game
      </button>
      <button
        type="button"
        class="mt-2 w-full rounded-full py-2 text-sm font-normal text-ink-muted-48 transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
        @click="emit('cancel')"
      >
        Cancel
      </button>
    </div>
  </div>
</template>