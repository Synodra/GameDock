<script setup>
// Game pictogram for the hub card: a die showing five — a "yahtzee".
// Pure glyph: the parent controls size and color via class fall-through
// (the pip dots inherit currentColor).
</script>

<template>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <circle cx="8.25" cy="8.25" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15.75" cy="8.25" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="8.25" cy="15.75" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15.75" cy="15.75" r="1.1" fill="currentColor" stroke="none" />
  </svg>
</template>