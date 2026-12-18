<script setup>
import Cell from './Cell.vue';
import { PEERS } from '../lib/sudoku.js';

const props = defineProps({
  board: { type: Array, required: true }, // 81 merged digits (givens + entries)
  givens: { type: Array, required: true }, // 81 original clues (0 = empty)
  notes: { type: Array, required: true }, // pencil marks per cell
  selected: { type: Number, default: null }, // selected cell index, or null
  conflicts: { type: Set, required: true },
  conflictHighlight: { type: Boolean, default: false },
});

const emit = defineEmits(['select']);

function isSelected(index) {
  return index === props.selected;
}

function isPeer(index) {
  return props.selected !== null && PEERS[props.selected].includes(index);
}

function isSameNumber(index) {
  const value = props.selected === null ? 0 : props.board[props.selected];
  return value !== 0 && !isSelected(index) && props.board[index] === value;
}
</script>

<template>
  <div
    class="mx-auto grid w-full max-w-[540px] touch-manipulation select-none grid-cols-9 overflow-hidden rounded-xl border-2 border-slate-300 bg-white shadow-md shadow-slate-900/5"
    role="grid"
    aria-label="Sudoku board"
  >
    <Cell
      v-for="(value, index) in board"
      :key="index"
      :index="index"
      :value="value"
      :given="givens[index] !== 0"
      :notes="notes[index]"
      :selected="isSelected(index)"
      :peer="isPeer(index)"
      :same-number="isSameNumber(index)"
      :conflict="conflictHighlight && conflicts.has(index)"
      @select="emit('select', $event)"
    />
  </div>
</template>