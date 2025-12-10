import { ref } from 'vue'

/**
 * 文本选择相关逻辑
 */
export function useTextSelection() {
  const currentSelection = ref(null)
  const tempHighlightElement = ref(null)

  /**
   * 检查选区是否在已标记区域内
   * @param {Range} range - 选区对象
   * @param {HTMLElement} containerRef - 容器元素
   */
  function isInMarkedArea(range, containerRef) {
    let node = range.commonAncestorContainer
    
    while (node && node !== containerRef) {
      if (node.nodeType === 1 && node.classList?.contains('annotation-mark')) {
        return true
      }
      node = node.parentNode
    }
    
    return false
  }

  /**
   * 添加临时高亮显示
   * @param {Range} range - 选区对象
   */
  function addTempHighlight(range) {
    // 移除之前的临时高亮
    removeTempHighlight()

    try {
      // 创建临时高亮容器
      const span = document.createElement('span')
      span.className = 'temp-selection-highlight'
      span.setAttribute('data-temp-highlight', 'true')
      
      // 包裹选中的内容
      // 注意：surroundContents() 只能处理选区完全在单个父元素内的情况
      // 如果选区跨越多个元素（如段落、列表项等），会抛出异常
      range.surroundContents(span)
      tempHighlightElement.value = span
    } catch (e) {
      // 跨元素选区时静默失败，保持浏览器默认选中效果
    }
  }

  /**
   * 移除临时高亮显示
   */
  function removeTempHighlight() {
    if (tempHighlightElement.value) {
      const parent = tempHighlightElement.value.parentNode
      if (parent) {
        // 将高亮元素的内容提取出来
        while (tempHighlightElement.value.firstChild) {
          parent.insertBefore(tempHighlightElement.value.firstChild, tempHighlightElement.value)
        }
        parent.removeChild(tempHighlightElement.value)
      }
      tempHighlightElement.value = null
    }

    // 清除所有可能遗留的临时高亮标记
    document.querySelectorAll('[data-temp-highlight]').forEach(el => {
      if (el.parentNode) {
        while (el.firstChild) {
          el.parentNode.insertBefore(el.firstChild, el)
        }
        el.parentNode.removeChild(el)
      }
    })
  }

  /**
   * 处理文本选择
   * @param {HTMLElement} containerRef - 容器元素
   * @returns {Object|null} 选择信息或null
   */
  function handleTextSelection(containerRef) {
    const selection = window.getSelection()
    
    // 验证选择对象
    if (!selection || selection.rangeCount === 0) {
      return null
    }
    
    const selectedText = selection.toString().trim()
    
    if (!selectedText || selectedText.length === 0) {
      return null
    }

    const range = selection.getRangeAt(0)
    
    // 验证 range 是否有效（不是折叠的）
    if (range.collapsed) {
      return null
    }
    
    // 验证选择的起点和终点是否在容器内（而不是松开鼠标的位置）
    if (!containerRef) {
      return null
    }
    
    const startInside = containerRef.contains(range.startContainer)
    const endInside = containerRef.contains(range.endContainer)

    // 只要选择的文本范围在容器内，就允许触发（无论鼠标在哪里松开）
    if (!startInside || !endInside) {
      return null
    }
    
    // 检查是否在已标记的区域内
    if (isInMarkedArea(range, containerRef)) {
      return null
    }

    currentSelection.value = {
      text: selectedText,
      range: range.cloneRange()
    }

    // 添加临时高亮
    addTempHighlight(range.cloneRange())

    return currentSelection.value
  }

  /**
   * 清除当前选择
   */
  function clearSelection() {
    removeTempHighlight()
    currentSelection.value = null
    window.getSelection().removeAllRanges()
  }

  return {
    currentSelection,
    handleTextSelection,
    clearSelection,
    removeTempHighlight
  }
}
