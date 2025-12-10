<template>
  <div 
    v-if="show"
    ref="inputBoxRef"
    class="annotation-input-box"
    :class="{ dragging: isDragging }"
    :style="{
      top: `${position.y}px`,
      left: `${position.x}px`
    }"
  >
    <div 
      class="input-header"
      @mousedown="handleDragStart"
    >
      <span class="drag-handle">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="4" y1="8" x2="20" y2="8"></line>
          <line x1="4" y1="16" x2="20" y2="16"></line>
        </svg>
        添加批注
      </span>
      <button @click="emit('close')" class="close-btn">×</button>
    </div>
    
    <!-- 显示选中的文本 -->
    <div v-if="selectedText" class="selected-text-preview">
      <div class="preview-label">选中的文本：</div>
      <div class="preview-content">{{ selectedText }}</div>
    </div>
    
    <textarea
      ref="textareaRef"
      :value="comment"
      @input="emit('update:comment', $event.target.value)"
      placeholder="输入批注内容..."
      class="comment-textarea"
      @keydown.enter.ctrl="emit('confirm')"
    ></textarea>
    <div class="input-footer">
      <button @click="emit('close')" class="cancel-btn">取消</button>
      <button @click="emit('confirm')" class="confirm-btn">确认 (Ctrl+Enter)</button>
    </div>
  </div>
</template>

<!-- 批注输入框 -->
 
<script setup>
import { ref, watch, nextTick } from 'vue'
import { useDrag } from '../../composables/useDrag'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  comment: {
    type: String,
    default: ''
  },
  selectedText: {
    type: String,
    default: ''
  },
  initialPosition: {
    type: Object,
    default: () => ({ x: 0, y: 0 })
  },
  containerRef: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['close', 'confirm', 'update:comment'])

const textareaRef = ref(null)
const inputBoxRef = ref(null)

const { isDragging, position, startDrag } = useDrag({
  containerRef: () => props.containerRef,
  elementRef: inputBoxRef,
  boundaryCheck: true
})

// 监听显示状态，只在从隐藏变为显示时设置初始位置
watch(() => props.show, (newVal, oldVal) => {
  if (newVal && !oldVal) {
    // 从隐藏变为显示时，设置初始位置
    position.value = { 
      x: props.initialPosition.x || 0, 
      y: props.initialPosition.y || 0
    }
    
    nextTick(() => {
      textareaRef.value?.focus()
    })
  }
})

function handleDragStart(e) {
  if (!e.target.closest('.input-header')) return
  
  const currentPosition = {
    left: parseFloat(position.value.x) || 0,
    top: parseFloat(position.value.y) || 0
  }
  
  startDrag(e, currentPosition)
}
</script>

<style scoped>
.annotation-input-box {
  position: absolute;
  z-index: 1000;
  background: white;
  border: 1px solid #ddd;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 360px;
  overflow: hidden;
  transition: box-shadow 0.2s;
}

.annotation-input-box.dragging {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
  cursor: move;
}

.input-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
  font-weight: 500;
  cursor: move;
  user-select: none;
}

.input-header:hover {
  background: #e9ecef;
}

.drag-handle {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #666;
}

.drag-handle svg {
  opacity: 0.5;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #666;
  cursor: pointer;
  padding: 0;
  width: 24px;
  height: 24px;
  line-height: 1;
  transition: color 0.2s;
}

.close-btn:hover {
  color: #333;
}

.comment-textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px 16px;
  border: none;
  resize: vertical;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.5;
  outline: none;
}

.input-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  background: #f8f9fa;
  border-top: 1px solid #e9ecef;
}

.cancel-btn,
.confirm-btn {
  padding: 6px 16px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.cancel-btn {
  background: white;
  color: #666;
}

.cancel-btn:hover {
  background: #f8f9fa;
  border-color: #999;
}

.confirm-btn {
  background: #007bff;
  color: white;
  border-color: #007bff;
}

.confirm-btn:hover {
  background: #0056b3;
  border-color: #0056b3;
}

.selected-text-preview {
  padding: 12px 16px;
  background: #f8f9fa;
  border-bottom: 1px solid #e9ecef;
}

.preview-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 6px;
  font-weight: 500;
}

.preview-content {
  font-size: 14px;
  color: #333;
  line-height: 1.5;
  max-height: 80px;
  overflow-y: auto;
  padding: 8px;
  background: white;
  border-radius: 4px;
  border: 1px solid #e0e0e0;
  white-space: pre-wrap;
  word-break: break-word;
}
</style>
