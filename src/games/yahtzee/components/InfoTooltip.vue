<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * Local replacement for the preline tooltip (preline 2 → 5 migration):
 * click-to-toggle, click-outside closes, Escape closes, and the tip is
 * placed to the right of the trigger — flipping to the left near the
 * viewport edge. Fixed positioning keeps it out of the scorecard's
 * horizontal scroll container.
 */
const props = defineProps<{ text: string }>()

const open = ref(false)
const root = ref<HTMLElement | null>(null)
const trigger = ref<HTMLButtonElement | null>(null)
const style = ref<Record<string, string>>({})

/** Worst-case tip width — keep in sync with `max-w-[13rem]` below. */
const TIP_WIDTH = 208

function toggle(): void {
  if (open.value) {
    close()
    return
  }
  const rect = trigger.value?.getBoundingClientRect()
  if (!rect) return
  style.value = {
    position: 'fixed',
    top: `${rect.top + rect.height / 2}px`,
    transform: 'translateY(-50%)',
  }
  if (rect.right + 8 + TIP_WIDTH <= window.innerWidth) {
    style.value.left = `${rect.right + 8}px`
  } else {
    style.value.right = `${window.innerWidth - rect.left + 8}px`
  }
  open.value = true
}

function close(): void {
  open.value = false
}

function onDocClick(event: MouseEvent): void {
  if (root.value && !root.value.contains(event.target as Node)) close()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') close()
}

onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
  // The tip is fixed-positioned: close it when the page scrolls underneath.
  window.addEventListener('scroll', close, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('scroll', close, true)
})
</script>

<template>
  <div ref="root" class="relative inline-block">
    <button
      ref="trigger"
      type="button"
      class="flex items-center gap-1.5 text-left transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-focus"
      :aria-expanded="open"
      @click="toggle"
    >
      <slot />
      <svg
        class="size-3.5 shrink-0 text-ink-muted-48"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </svg>
    </button>

    <Transition
      enter-active-class="transition duration-100 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <span
        v-if="open"
        role="tooltip"
        class="z-50 inline-block w-max max-w-[13rem] rounded-sm bg-ink px-2.5 py-1.5 text-left text-xs font-normal leading-snug text-white"
        :style="style"
      >
        {{ props.text }}
      </span>
    </Transition>
  </div>
</template>