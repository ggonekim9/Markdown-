import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { globalAlert } from '../composables/useDialog'

export const useAnnotationStore = defineStore('annotation', () => {
  // 状态
  const annotations = ref([])
  const markdownContent = ref('')
  const activeAnnotationId = ref(null)
  
  // 下一个mark编号
  const nextMarkId = computed(() => {
    if (annotations.value.length === 0) return 1
    const maxId = Math.max(...annotations.value.map(a => a.markId))
    return maxId + 1
  })

  // 添加批注
  const addAnnotation = (annotation) => {
    annotations.value.push({
      id: annotation.id,
      markId: annotation.markId,
      text: annotation.text,
      comment: annotation.comment,
      timestamp: Date.now()
    })
    saveToLocalStorage()
  }

  // 更新批注
  const updateAnnotation = (id, updates) => {
    const index = annotations.value.findIndex(a => a.id === id)
    if (index !== -1) {
      annotations.value[index] = { ...annotations.value[index], ...updates }
      saveToLocalStorage()
    }
  }

  // 删除批注
  const deleteAnnotation = (id) => {
    const annotation = annotations.value.find(a => a.id === id)
    if (!annotation) return

    // 从markdown中移除标记
    const markTag = `<mark_${annotation.markId}>`
    const endTag = `</mark_${annotation.markId}>`
    markdownContent.value = markdownContent.value
      .replace(markTag, '')
      .replace(endTag, '')
    
    annotations.value = annotations.value.filter(a => a.id !== id)
    saveToLocalStorage()
    saveMarkdownToLocalStorage()
  }

  // 设置激活的批注
  const setActiveAnnotation = (id) => {
    activeAnnotationId.value = id
  }

  // 更新Markdown内容
  const updateMarkdownContent = (content) => {
    markdownContent.value = content
    saveMarkdownToLocalStorage()
  }

  // 从Markdown中解析现有批注
  const parseAnnotationsFromMarkdown = (content) => {
    const markRegex = /<mark_(\d+)>(.*?)<\/mark_\1>/gs
    const parsedAnnotations = []
    let match

    while ((match = markRegex.exec(content)) !== null) {
      const markId = parseInt(match[1])
      const text = match[2]
      
      // 查找是否已有对应批注
      const existing = annotations.value.find(a => a.markId === markId)
      if (existing) {
        parsedAnnotations.push(existing)
      } else {
        // 如果没有批注记录，创建一个空批注
        parsedAnnotations.push({
          id: Date.now() + markId,
          markId,
          text,
          comment: '',
          timestamp: Date.now()
        })
      }
    }

    annotations.value = parsedAnnotations
    saveToLocalStorage()
  }

  // 保存到LocalStorage
  const saveToLocalStorage = () => {
    try {
      localStorage.setItem('annotations', JSON.stringify(annotations.value))
    } catch (error) {
      console.error('保存批注失败:', error)
      // 可能是超出存储限制
      if (error.name === 'QuotaExceededError') {
        globalAlert('存储空间已满，请导出数据后清理')
      }
    }
  }

  const saveMarkdownToLocalStorage = () => {
    try {
      localStorage.setItem('markdownContent', markdownContent.value)
    } catch (error) {
      console.error('保存Markdown失败:', error)
      if (error.name === 'QuotaExceededError') {
        globalAlert('存储空间已满，请导出数据后清理')
      }
    }
  }

  // 从LocalStorage加载
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('annotations')
      if (saved) {
        annotations.value = JSON.parse(saved)
      }

      const savedMarkdown = localStorage.getItem('markdownContent')
      if (savedMarkdown) {
        markdownContent.value = savedMarkdown
      }
    } catch (error) {
      console.error('加载数据失败:', error)
      globalAlert('数据加载失败，可能已损坏')
    }
  }

  // 清空所有批注
  const clearAll = () => {
    annotations.value = []
    activeAnnotationId.value = null
    saveToLocalStorage()
  }

  return {
    annotations,
    markdownContent,
    activeAnnotationId,
    nextMarkId,
    addAnnotation,
    updateAnnotation,
    deleteAnnotation,
    setActiveAnnotation,
    updateMarkdownContent,
    parseAnnotationsFromMarkdown,
    loadFromLocalStorage,
    clearAll
  }
})
