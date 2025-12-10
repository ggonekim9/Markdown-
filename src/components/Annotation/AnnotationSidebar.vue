<template>
  <div class="annotation-sidebar">
    <div class="sidebar-header">
      <h3>批注列表 ({{ store.annotations.length }})</h3>
      <button 
        v-if="store.annotations.length > 0"
        @click="clearAll" 
        class="clear-btn"
        title="清空所有批注"
      >
        清空
      </button>
    </div>

    <div class="sidebar-content" ref="sidebarContentRef">
      <div v-if="store.annotations.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
          <polyline points="14 2 14 8 20 8"></polyline>
          <line x1="12" y1="18" x2="12" y2="12"></line>
          <line x1="9" y1="15" x2="15" y2="15"></line>
        </svg>
        <p>暂无批注</p>
        <p class="hint">选中文本后添加批注</p>
      </div>

      <TransitionGroup name="list" tag="div" class="annotation-list">
        <AnnotationCard
          v-for="annotation in sortedAnnotations"
          :key="annotation.id"
          :ref="el => setAnnotationRef(annotation.id, el)"
          :annotation="annotation"
          :is-active="store.activeAnnotationId === annotation.id"
          :should-flash="flashingIds.has(annotation.id)"
          @click="handleCardClick(annotation)"
          @edit="handleEdit"
          @delete="handleDelete(annotation.id)"
        />
      </TransitionGroup>
    </div>
  </div>
</template>

<!-- 批注侧边栏容器 -->
 
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAnnotationStore } from '../../stores/annotationStore'
import { useDialog } from '../../composables/useDialog'
import AnnotationCard from './AnnotationCard.vue'

const store = useAnnotationStore()
const { confirm, alert } = useDialog()

const sidebarContentRef = ref(null)
const annotationRefs = new Map()
const flashingIds = ref(new Set())

// 按时间倒序排序
const sortedAnnotations = computed(() => {
  return [...store.annotations].sort((a, b) => b.timestamp - a.timestamp)
})

// 设置注解元素引用
function setAnnotationRef(id, el) {
  if (el) {
    annotationRefs.set(id, el)
  } else {
    annotationRefs.delete(id)
  }
}

// 点击卡片
function handleCardClick(annotation) {
  store.setActiveAnnotation(annotation.id)
  
  const event = new CustomEvent('scrollToMark', {
    detail: { markId: annotation.markId }
  })
  window.dispatchEvent(event)
}

// 编辑批注
async function handleEdit({ id, comment }) {
  try {
    store.updateAnnotation(id, { comment })
  } catch (error) {
    console.error('保存批注失败:', error)
    await alert('保存失败，请重试')
  }
}

// 删除批注
async function handleDelete(id) {
  const confirmed = await confirm({
    title: '确认删除',
    message: '确定要删除此批注吗？',
    danger: true
  })
  
  if (confirmed) {
    try {
      store.deleteAnnotation(id)
    } catch (error) {
      console.error('删除批注失败:', error)
      await alert('删除失败，请重试')
    }
  }
}

// 清空所有批注
async function clearAll() {
  const confirmed = await confirm({
    title: '确认清空',
    message: '确定要清空所有批注吗？此操作不可恢复。',
    danger: true
  })
  
  if (confirmed) {
    try {
      let content = store.markdownContent
      content = content.replace(/<mark_\d+>/g, '')
      content = content.replace(/<\/mark_\d+>/g, '')
      store.updateMarkdownContent(content)
      store.clearAll()
    } catch (error) {
      console.error('清空批注失败:', error)
      await alert('清空失败，请重试')
    }
  }
}

// 监听滚动到批注的事件
function handleScrollToAnnotation(event) {
  const { id } = event.detail
  const element = annotationRefs.get(id)
  
  if (element && sidebarContentRef.value) {
    element.$el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    
    flashingIds.value.add(id)
    setTimeout(() => {
      flashingIds.value.delete(id)
    }, 2000)
  }
}

onMounted(() => {
  window.addEventListener('scrollToAnnotation', handleScrollToAnnotation)
})

onUnmounted(() => {
  window.removeEventListener('scrollToAnnotation', handleScrollToAnnotation)
})
</script>

<style scoped>
.annotation-sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: #f8f9fa;
  border-left: 1px solid #e9ecef;
}

.sidebar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: white;
  border-bottom: 1px solid #e9ecef;
}

.sidebar-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.clear-btn {
  padding: 6px 12px;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
}

.clear-btn:hover {
  background: #c82333;
}

.sidebar-content {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #999;
  text-align: center;
  padding: 40px 20px;
}

.empty-state svg {
  color: #ccc;
  margin-bottom: 16px;
}

.empty-state p {
  margin: 8px 0;
}

.empty-state .hint {
  font-size: 14px;
  color: #bbb;
}

.annotation-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 列表动画 */
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(-30px);
}

.list-move {
  transition: transform 0.3s ease;
}
</style>
