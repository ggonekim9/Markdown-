import { computed } from 'vue'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

/**
 * Markdown渲染相关逻辑
 * @param {Function} getMarkdownContent - 获取Markdown内容的函数
 */
export function useMarkdown(getMarkdownContent) {
  // 配置marked
  marked.setOptions({
    breaks: true,
    gfm: true
  })

  /**
   * 渲染Markdown并处理mark标签
   */
  const renderedHtml = computed(() => {
    const markdownContent = getMarkdownContent()
    if (!markdownContent) return ''
    
    try {
      let content = markdownContent
      
      // 先将<mark_N>标签转换为带样式的span
      content = content.replace(/<mark_(\d+)>(.*?)<\/mark_\1>/gs, (_match, id, text) => {
        return `<span class="annotation-mark" data-mark-id="${id}">${text}</span>`
      })
      
      // 渲染Markdown
      let html = marked.parse(content, { 
        breaks: true,
        gfm: true
      })
      
      // 清理HTML
      html = DOMPurify.sanitize(html, {
        ADD_ATTR: ['data-mark-id', 'class'],
        ALLOWED_TAGS: ['p', 'br', 'strong', 'em', 'code', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'a', 'blockquote', 'span', 'div'],
        KEEP_CONTENT: true
      })
      
      // 添加点击事件处理
      html = html.replace(/<span class="annotation-mark" data-mark-id="(\d+)">/g, (_match, id) => {
        return `<span class="annotation-mark" data-mark-id="${id}" onclick="window.handleMarkClick(${id})">`
      })
      
      return html
    } catch (error) {
      console.error('Markdown渲染失败:', error)
      return '<p style="color: red;">渲染失败，请检查Markdown格式</p>'
    }
  })

  /**
   * 在markdown中查找选中文本的位置
   */
  function findTextInMarkdown(markdown, text) {
    const searchText = text.trim()
    
    // 1. 尝试精确匹配
    let index = markdown.indexOf(searchText)
    if (index !== -1) return index
    
    // 2. 尝试处理换行符的情况
    const textWithoutNewlines = searchText.replace(/\s+/g, ' ')
    const markdownWithoutNewlines = markdown.replace(/\s+/g, ' ')
    index = markdownWithoutNewlines.indexOf(textWithoutNewlines)
    if (index !== -1) {
      // 映射回原始位置
      let count = 0
      let realIndex = 0
      for (let i = 0; i < markdown.length && count < index; i++) {
        if (!/\s/.test(markdown[i])) {
          count++
        }
        realIndex = i + 1
      }
      return realIndex
    }
    
    // 3. 尝试匹配第一句话
    const firstSentence = searchText.split(/[。！？.!?]/)[0].trim()
    if (firstSentence.length > 5) {
      index = markdown.indexOf(firstSentence)
      if (index !== -1) return index
    }
    
    // 4. 尝试匹配关键词
    const words = searchText.split(/\s+/).filter(w => w.length > 3)
    if (words.length > 0) {
      const longestWord = words.reduce((a, b) => a.length > b.length ? a : b)
      index = markdown.indexOf(longestWord)
      if (index !== -1) return index
    }
    
    return -1
  }

  return {
    renderedHtml,
    findTextInMarkdown
  }
}
