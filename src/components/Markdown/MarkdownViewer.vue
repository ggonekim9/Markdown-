<template>
  <div class="markdown-viewer" ref="viewerRef" @mouseup="handleMouseUp">
    <MarkdownRenderer 
      :html="renderedHtml"
      ref="rendererRef"
    />

    <AnnotationInputBox
      :show="showAnnotationInput"
      v-model:comment="currentComment"
      :selected-text="selectedText"
      :initial-position="inputBoxPosition"
      :container-ref="viewerRef"
      @close="closeAnnotationInput"
      @confirm="confirmAnnotation"
    />
  </div>
</template>

<!-- Markdown查看器容器 -->
 
<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useAnnotationStore } from '../../stores/annotationStore'
import { useMarkdown } from '../../composables/useMarkdown'
import { useTextSelection } from '../../composables/useTextSelection'
import { useDialog } from '../../composables/useDialog'
import MarkdownRenderer from './MarkdownRenderer.vue'
import AnnotationInputBox from '../Annotation/AnnotationInputBox.vue'

const store = useAnnotationStore()
const { alert } = useDialog()

const viewerRef = ref(null)
const rendererRef = ref(null)
const showAnnotationInput = ref(false)
const currentComment = ref('')
const selectedText = ref('')
const inputBoxPosition = ref({ x: 0, y: 0 })

// 使用composables
const { renderedHtml, findTextInMarkdown } = useMarkdown(() => store.markdownContent)
const { currentSelection, handleTextSelection: processSelection, clearSelection } = useTextSelection()

// 处理鼠标松开事件
function handleMouseUp() {
  // 延迟处理，确保浏览器完成文本选择
  setTimeout(() => {
    handleTextSelection()
  }, 50)
}

// 处理文本选择
function handleTextSelection() {
  const containerElement = rendererRef.value?.contentRef
  if (!containerElement) return
  
  const selection = processSelection(containerElement)
  if (!selection) return

  selectedText.value = selection.text

  // 使用多重延迟策略确保获取正确的位置
  nextTick(() => {
    requestAnimationFrame(() => {
      const currentSel = window.getSelection()
      if (!currentSel || currentSel.rangeCount === 0) return
      
      const currentRange = currentSel.getRangeAt(0)
      const rect = currentRange.getBoundingClientRect()
      
      // 验证 rect 是否有效
      if (isValidRect(rect)) {
        calculateAndShowInputBox(rect)
      } else {
        // 如果无效，使用延迟重试
        setTimeout(() => {
          const retrySel = window.getSelection()
          if (retrySel && retrySel.rangeCount > 0) {
            const retryRect = retrySel.getRangeAt(0).getBoundingClientRect()
            if (isValidRect(retryRect)) {
              calculateAndShowInputBox(retryRect)
            } else {
              showInputBoxAtMousePosition()
            }
          }
        }, 150)
      }
    })
  })
}

// 验证 rect 是否有效
function isValidRect(rect) {
  return rect && rect.width > 0 && rect.height > 0
}

// 备用方案：在视图中心显示输入框
function showInputBoxAtMousePosition() {
  if (!viewerRef.value) return
  
  const scrollLeft = viewerRef.value.scrollLeft
  const scrollTop = viewerRef.value.scrollTop
  const x = (viewerRef.value.clientWidth / 2) - 180 + scrollLeft
  const y = (viewerRef.value.clientHeight / 2) - 140 + scrollTop
  
  inputBoxPosition.value = { x: Math.max(20, x), y: Math.max(20, y) }
  showAnnotationInput.value = true
  currentComment.value = ''
}

// 计算并显示输入框
function calculateAndShowInputBox(rect) {
  if (!viewerRef.value) return
  
  const viewerRect = viewerRef.value.getBoundingClientRect()
  const scrollLeft = viewerRef.value.scrollLeft
  const scrollTop = viewerRef.value.scrollTop
  const inputBoxWidth = 360
  const inputBoxHeight = 280
  
  // 计算基础位置（选中文本下方10px）
  let x = rect.left - viewerRect.left + scrollLeft
  let y = rect.bottom - viewerRect.top + scrollTop + 10
  
  // 边界检查
  const maxX = viewerRef.value.scrollWidth - inputBoxWidth - 20
  const maxY = viewerRef.value.scrollHeight - inputBoxHeight - 20
  
  x = Math.max(20, Math.min(maxX, x))
  
  if (y > maxY) {
    // 如果下方空间不够，显示在选中文本上方
    y = rect.top - viewerRect.top + scrollTop - inputBoxHeight - 10
    y = Math.max(20, y)
  }
  
  inputBoxPosition.value = { x, y }
  showAnnotationInput.value = true
  currentComment.value = ''
}

// 关闭批注输入框
function closeAnnotationInput() {
  showAnnotationInput.value = false
  currentComment.value = ''
  selectedText.value = ''
  clearSelection()
}

// 确认批注
async function confirmAnnotation() {
  if (!currentComment.value.trim() || !currentSelection.value) {
    return
  }

  const markId = store.nextMarkId
  const selectedText = currentSelection.value.text.trim()

  // 在markdown源文本中插入标记
  const markTag = `<mark_${markId}>`
  const endTag = `</mark_${markId}>`
  
  const content = store.markdownContent
  const textIndex = findTextInMarkdown(content, selectedText)
  
  if (textIndex !== -1) {
    const newContent = 
      content.slice(0, textIndex) + 
      markTag + 
      content.slice(textIndex, textIndex + selectedText.length) + 
      endTag + 
      content.slice(textIndex + selectedText.length)
    
    store.updateMarkdownContent(newContent)
    
    store.addAnnotation({
      id: Date.now(),
      markId,
      text: selectedText,
      comment: currentComment.value
    })
  } else {
    await alert('无法定位文本位置，请重试或选择更明确的文本段落')
  }

  closeAnnotationInput()
}

// 监听外部滚动到标记的事件
function handleScrollToMark(event) {
  const { markId } = event.detail
  const contentRef = rendererRef.value?.contentRef
  const markElement = contentRef?.querySelector(`[data-mark-id="${markId}"]`)
  
  if (markElement) {
    markElement.scrollIntoView({ behavior: 'smooth', block: 'center' })
    
    markElement.classList.add('highlight-flash')
    setTimeout(() => {
      markElement.classList.remove('highlight-flash')
    }, 2000)
  }
}

// 生命周期钩子
onMounted(() => {
  // 全局处理mark点击事件
  window.handleMarkClick = (markId) => {
    const annotation = store.annotations.find(a => a.markId === parseInt(markId))
    if (annotation) {
      store.setActiveAnnotation(annotation.id)
      
      nextTick(() => {
        const event = new CustomEvent('scrollToAnnotation', { 
          detail: { id: annotation.id } 
        })
        window.dispatchEvent(event)
      })
    }
  }
  
  // 监听滚动到标记事件
  window.addEventListener('scrollToMark', handleScrollToMark)
})

onUnmounted(() => {
  delete window.handleMarkClick
  window.removeEventListener('scrollToMark', handleScrollToMark)
})

// 监听store的markdown内容变化
watch(() => store.markdownContent, (newContent) => {
  nextTick(() => {
    if (newContent) {
      const hasMarks = /<mark_\d+>/.test(newContent)
      
      if (hasMarks) {
        store.parseAnnotationsFromMarkdown(newContent)
      }
    }
  })
}, { immediate: true })
</script>

<style scoped>
.markdown-viewer {
  position: relative;
  height: 100%;
  overflow-y: auto;
  padding: 40px;
  background: white;
}
</style>
