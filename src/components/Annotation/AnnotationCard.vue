<template>
  <div
    class="annotation-card"
    :class="{ active: isActive, 'highlight-flash': shouldFlash }"
    @click="emit('click')"
  >
    <div class="card-header">
      <span class="mark-badge">标记 #{{ annotation.markId }}</span>
      <span class="timestamp">{{ formattedTime }}</span>
    </div>
    
    <div class="card-content">
      <div class="original-text">
        <div class="text-label">原文：</div>
        <div class="text-content">{{ annotation.text }}</div>
      </div>
      
      <div v-if="isEditing" class="edit-mode">
        <textarea
          v-model="editValue"
          class="edit-textarea"
          @keydown.enter.ctrl="handleSave"
          @keydown.esc="handleCancel"
          ref="editTextareaRef"
        ></textarea>
        <div class="edit-actions">
          <button @click="handleCancel" class="btn-cancel">取消</button>
          <button @click="handleSave" class="btn-save">保存</button>
        </div>
      </div>
      
      <div v-else class="comment-section">
        <div class="text-label">批注：</div>
        <div class="comment-content">
          {{ annotation.comment || '(无批注内容)' }}
        </div>
      </div>
    </div>

    <div class="card-actions">
      <button 
        @click.stop="startEdit" 
        class="action-btn edit-btn"
        title="编辑批注"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
        编辑
      </button>
      <button 
        @click.stop="emit('delete')" 
        class="action-btn delete-btn"
        title="删除批注"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
        删除
      </button>
    </div>
  </div>
</template>

<!-- 单个批注卡片 -->
 
<script setup>
import { ref, computed, nextTick } from 'vue'
import { useDialog } from '../../composables/useDialog'
import { formatTime } from '../../utils/dateFormat'

const props = defineProps({
  annotation: {
    type: Object,
    required: true
  },
  isActive: {
    type: Boolean,
    default: false
  },
  shouldFlash: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['click', 'edit', 'delete'])

const { alert } = useDialog()
const isEditing = ref(false)
const editValue = ref('')
const editTextareaRef = ref(null)

const formattedTime = computed(() => formatTime(props.annotation.timestamp))

function startEdit() {
  isEditing.value = true
  editValue.value = props.annotation.comment
  
  nextTick(() => {
    editTextareaRef.value?.focus()
  })
}

function handleCancel() {
  isEditing.value = false
  editValue.value = ''
}

async function handleSave() {
  if (editValue.value.trim().length === 0) {
    await alert('批注内容不能为空')
    return
  }
  emit('edit', { id: props.annotation.id, comment: editValue.value })
  isEditing.value = false
}
</script>

<style scoped>
.annotation-card {
  background: white;
  border: 2px solid transparent;
  border-radius: 8px;
  padding: 16px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.annotation-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: translateY(-2px);
}

.annotation-card.active {
  border-color: #007bff;
  box-shadow: 0 4px 12px rgba(0, 123, 255, 0.2);
}

.annotation-card.highlight-flash {
  animation: cardFlash 2s ease-in-out;
}

@keyframes cardFlash {
  0%, 100% {
    background: white;
  }
  50% {
    background: #e7f3ff;
  }
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.mark-badge {
  display: inline-block;
  padding: 4px 8px;
  background: #e7f3ff;
  color: #007bff;
  font-size: 12px;
  font-weight: 600;
  border-radius: 4px;
}

.timestamp {
  font-size: 12px;
  color: #999;
}

.card-content {
  margin-bottom: 12px;
}

.original-text,
.comment-section {
  margin-bottom: 12px;
}

.text-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
  font-weight: 500;
}

.text-content {
  font-size: 14px;
  color: #333;
  line-height: 1.6;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  border-left: 3px solid #ffc107;
}

.comment-content {
  font-size: 14px;
  color: #555;
  line-height: 1.6;
  padding: 8px;
  background: #f8f9fa;
  border-radius: 4px;
  white-space: pre-wrap;
}

.edit-mode {
  margin-top: 8px;
}

.edit-textarea {
  width: 100%;
  min-height: 80px;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-family: inherit;
  font-size: 14px;
  resize: vertical;
  margin-bottom: 8px;
}

.edit-textarea:focus {
  outline: none;
  border-color: #007bff;
}

.edit-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn-cancel,
.btn-save {
  padding: 6px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-cancel {
  background: white;
  color: #666;
}

.btn-cancel:hover {
  background: #f8f9fa;
}

.btn-save {
  background: #28a745;
  color: white;
  border-color: #28a745;
}

.btn-save:hover {
  background: #218838;
}

.card-actions {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.action-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 12px;
  background: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.2s;
  flex: 1;
  justify-content: center;
}

.action-btn:hover {
  background: #f8f9fa;
}

.edit-btn:hover {
  border-color: #007bff;
  color: #007bff;
}

.delete-btn:hover {
  border-color: #dc3545;
  color: #dc3545;
}
</style>
