<template>
  <div class="app-container">
    <AppHeader 
      @load-sample="loadSampleContent"
      @open-editor="openEditModal"
      @export-data="exportData"
    />

    <main class="app-main">
      <div class="content-panel">
        <MarkdownViewer />
      </div>
      <div class="sidebar-panel">
        <AnnotationSidebar />
      </div>
    </main>

    <EditModal
      :show="showEditModal"
      v-model:content="editingContent"
      @close="closeEditModal"
      @save="saveContent"
    />

    <ConfirmDialog
      :show="dialogState.show"
      :type="dialogState.type"
      :title="dialogState.title"
      :message="dialogState.message"
      :confirm-text="dialogState.confirmText"
      :cancel-text="dialogState.cancelText"
      :danger="dialogState.danger"
      @confirm="handleConfirm"
      @cancel="handleCancel"
      @close="closeDialog"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAnnotationStore } from './stores/annotationStore'
import { useDialog } from './composables/useDialog'
import { exportJSON } from './utils/fileExport'
import { SAMPLE_CONTENT } from './constants/sampleContent'
import AppHeader from './components/AppHeader.vue'
import EditModal from './components/EditModal.vue'
import MarkdownViewer from './components/Markdown/MarkdownViewer.vue'
import AnnotationSidebar from './components/Annotation/AnnotationSidebar.vue'
import ConfirmDialog from './components/ConfirmDialog.vue'

const store = useAnnotationStore()
const { dialogState, confirm, alert, handleConfirm, handleCancel, closeDialog } = useDialog()
const showEditModal = ref(false)
const editingContent = ref('')

// 加载示例内容（手动点击按钮时调用）
async function loadSampleContent() {
  const hasExistingData = store.markdownContent || store.annotations.length > 0
  
  if (hasExistingData) {
    const confirmed = await confirm({
      title: '确认加载示例',
      message: '加载示例数据将会清空当前所有内容和批注，确定要继续吗？\n\n建议先导出现有数据以防丢失。',
      danger: true
    })
    
    if (!confirmed) {
      return
    }
  }
  
  store.clearAll()
  store.updateMarkdownContent(SAMPLE_CONTENT)
  
  if (hasExistingData) {
    await alert({
      title: '加载成功',
      message: '示例数据已加载！\n\n提示：选中文本可以添加批注'
    })
  }
}

// 首次自动加载示例内容（不显示提示）
function initSampleContent() {
  store.updateMarkdownContent(SAMPLE_CONTENT)
}

// 打开编辑模态框
function openEditModal() {
  editingContent.value = store.markdownContent
  showEditModal.value = true
}

// 关闭编辑模态框
function closeEditModal() {
  showEditModal.value = false
  editingContent.value = ''
}

// 保存内容
async function saveContent() {
  try {
    store.updateMarkdownContent(editingContent.value)
    closeEditModal()
  } catch (error) {
    console.error('保存失败:', error)
    await alert('保存失败，请重试')
  }
}

// 导出数据
async function exportData() {
  try {
    const data = {
      markdown: store.markdownContent,
      annotations: store.annotations,
      exportTime: new Date().toISOString()
    }
    exportJSON(data, 'annotations')
  } catch (error) {
    console.error('导出失败:', error)
    await alert('导出失败，请重试')
  }
}

// 初始化
onMounted(() => {
  store.loadFromLocalStorage()
  
  if (!store.markdownContent) {
    initSampleContent()
  }
})
</script>

<style scoped>
.app-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

.app-main {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.content-panel {
  flex: 1;
  overflow: hidden;
}

.sidebar-panel {
  width: 400px;
  overflow: hidden;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .sidebar-panel {
    width: 320px;
  }
}

@media (max-width: 768px) {
  .app-main {
    flex-direction: column;
  }
  
  .sidebar-panel {
    width: 100%;
    height: 300px;
  }
}
</style>
