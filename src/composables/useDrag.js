import { ref, onUnmounted } from 'vue'

/**
 * 拖拽功能的通用逻辑
 * @param {Object} options - 配置选项
 */
export function useDrag(options = {}) {
  const {
    containerRef = null,
    boundaryCheck = true,
    elementRef = null // 被拖拽元素的引用
  } = options

  const isDragging = ref(false)
  const dragOffset = ref({ x: 0, y: 0 })
  const position = ref({ x: 0, y: 0 })

  /**
   * 开始拖拽
   */
  function startDrag(e, currentPosition = { left: 0, top: 0 }) {
    isDragging.value = true
    
    // 支持函数形式的 containerRef
    const container = typeof containerRef === 'function' ? containerRef() : containerRef?.value
    
    if (!container) {
      dragOffset.value = {
        x: e.clientX - currentPosition.left,
        y: e.clientY - currentPosition.top
      }
    } else {
      const containerRect = container.getBoundingClientRect()
      const mouseX = e.clientX - containerRect.left + container.scrollLeft
      const mouseY = e.clientY - containerRect.top + container.scrollTop
      
      dragOffset.value = {
        x: mouseX - currentPosition.left,
        y: mouseY - currentPosition.top
      }
    }
    
    document.addEventListener('mousemove', onDrag)
    document.addEventListener('mouseup', stopDrag)
    
    e.preventDefault()
  }

  /**
   * 拖拽中
   */
  function onDrag(e) {
    if (!isDragging.value) return
    
    // 支持函数形式的 containerRef
    const container = typeof containerRef === 'function' ? containerRef() : containerRef?.value
    let newX, newY
    
    if (!container) {
      newX = e.clientX - dragOffset.value.x
      newY = e.clientY - dragOffset.value.y
    } else {
      const containerRect = container.getBoundingClientRect()
      newX = e.clientX - containerRect.left + container.scrollLeft - dragOffset.value.x
      newY = e.clientY - containerRect.top + container.scrollTop - dragOffset.value.y
      
      if (boundaryCheck && elementRef?.value) {
        // 获取被拖拽元素的尺寸
        const elementRect = elementRef.value.getBoundingClientRect()
        const elementWidth = elementRect.width
        const elementHeight = elementRect.height
        
        // 获取容器的 padding
        const computedStyle = window.getComputedStyle(container)
        const paddingLeft = parseFloat(computedStyle.paddingLeft) || 0
        const paddingTop = parseFloat(computedStyle.paddingTop) || 0
        const paddingRight = parseFloat(computedStyle.paddingRight) || 0
        const paddingBottom = parseFloat(computedStyle.paddingBottom) || 0
        
        // 计算可用区域（减去 padding）
        const availableWidth = container.scrollWidth - paddingLeft - paddingRight
        const availableHeight = container.scrollHeight - paddingTop - paddingBottom
        
        // 计算边界
        const minX = paddingLeft
        const minY = paddingTop
        const maxX = paddingLeft + availableWidth - elementWidth
        const maxY = paddingTop + availableHeight - elementHeight
        
        // 限制在边界内
        newX = Math.max(minX, Math.min(maxX, newX))
        newY = Math.max(minY, Math.min(maxY, newY))
      }
    }
    
    position.value = { x: newX, y: newY }
    
    e.preventDefault()
  }

  /**
   * 停止拖拽
   */
  function stopDrag() {
    isDragging.value = false
    document.removeEventListener('mousemove', onDrag)
    document.removeEventListener('mouseup', stopDrag)
  }

  // 组件卸载时清理
  onUnmounted(() => {
    document.removeEventListener('mousemove', onDrag)
    document.removeEventListener('mouseup', stopDrag)
  })

  return {
    isDragging,
    position,
    startDrag,
    stopDrag
  }
}
