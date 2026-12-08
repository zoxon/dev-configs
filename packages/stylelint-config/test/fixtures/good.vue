<script lang="ts" setup>
import { ref } from 'vue'

const color = ref('red')
</script>

<template>
  <p class="note">
    <span class="note__text">Text</span>
  </p>
</template>

<style scoped>
.note {
  display: block;
  color: v-bind(color);

  :deep(.note__text) {
    font-weight: 600;
  }
}

:slotted(.note) {
  margin: 0;
}

:global(.page) {
  margin: 0;
}
</style>
