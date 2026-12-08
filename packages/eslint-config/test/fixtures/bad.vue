<template>
  <div v-for="item in items" :class='cls'>{{item}}</div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const items = ref([1, 2]);
var cls = "a"
defineProps<{ a: string }>()
</script>
