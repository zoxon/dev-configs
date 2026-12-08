<script lang="ts" setup>
import { computed, ref } from 'vue'

interface Props {
  label: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ change: [value: number] }>()

const count = ref(0)
const doubled = computed(() => count.value * 2)

function increment(): void {
  count.value += 1
  emit('change', count.value)
}
</script>

<template>
  <button
    type="button"
    class="counter"
    @click="increment"
  >
    {{ props.label }}: {{ doubled }}
  </button>
</template>

<style scoped>
.counter {
  color: red;
}
</style>
