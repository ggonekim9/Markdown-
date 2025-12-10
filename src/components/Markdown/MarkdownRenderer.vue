<template>
  <div 
    ref="contentRef"
    class="markdown-body"
    v-html="html"
  ></div>
</template>

<!-- 纯渲染组件 -->
 
<script setup>
import { ref } from 'vue'

defineProps({
  html: {
    type: String,
    default: ''
  }
})

const contentRef = ref(null)

defineExpose({
  contentRef
})
</script>

<style scoped>
.markdown-body {
  max-width: 900px;
  margin: 0 auto;
  user-select: text;
}
</style>
