<script setup>
import { computed } from 'vue';

const props = defineProps({
  index: { type: Number, required: true },
  value: { type: Number, default: 0 },
  given: { type: Boolean, default: false },
  notes: { type: Array, default: () => [] },
  selected: { type: Boolean, default: false },
  peer: { type: Boolean, default: false }, // same row, column, or 3x3 box
  sameNumber: { type: Boolean, default: false },
  conflict: { type: Boolean, default: false },
});

const emit = defineEmits(['select']);

const row = computed(() => Math.floor(props.index / 9));
const col = computed(() => props.index % 9);

const background = computed(() => {
  if (props.selected) return 'bg-indigo-200';
  if (props.sameNumber) return 'bg-indigo-100';
  if (props.peer) return 'bg-indigo-50';
  if (props.conflict) return 'bg-red-100';
  return 'bg-white';
});

// Gentle hover only on plain editable cells, so it never overrides the
// selection / peer / same-number / conflict tints.
const hoverable = computed(
  () => !props.given && !props.selected && !props.peer && !props.sameNumber && !props.conflict
);

// Thick borders between the 3x3 boxes (the grid container draws the outer edge).
const boxClasses = computed(() => ({
  'border-l-2 border-l-slate-400': col.value % 3 === 0 && col.value > 0,
  'border-t-2 border-t-slate-400': row.value % 3 === 0 && row.value > 0,
}));

const valueClasses = computed(() => {
  if (props.given) return 'font-bold text-slate-900';
  if (props.conflict) return 'font-medium text-red-600';
  if (props.sameNumber) return 'font-semibold text-indigo-800';
  return 'font-medium text-indigo-600';
});

const label = computed(() => {
  const position = `Row ${row.value + 1}, column ${col.value + 1}`;
  if (props.given) return `${position}: ${props.value} (clue)`;
  if (props.value) return `${position}: ${props.value}`;
  if (props.notes.length) return `${position}: notes ${props.notes.join(', ')}`;
  return `${position}: empty`;
});
</script>

<template>
  <button
    type="button"
    class="relative flex aspect-square select-none items-center justify-center border border-slate-200 transition-colors duration-100 focus:outline-none focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-500"
    :class="[background, boxClasses, hoverable ? 'hover:bg-slate-100' : '']"
    :aria-label="label"
    @click="emit('select', index)"
  >
    <span v-if="value" class="text-xl leading-none tabular-nums sm:text-2xl" :class="valueClasses">
      {{ value }}
    </span>
    <span v-else-if="notes.length" class="grid h-full w-full grid-cols-3 grid-rows-3 p-px">
      <span
        v-for="n in 9"
        :key="n"
        class="flex items-center justify-center text-[8px] leading-none text-slate-400 sm:text-[10px]"
      >
        {{ notes.includes(n) ? n : '' }}
      </span>
    </span>
  </button>
</template>