/**
 * 导出JSON数据为文件
 * @param {Object} data - 要导出的数据对象
 * @param {string} filename - 文件名（不含扩展名）
 */
export function exportJSON(data, filename = 'export') {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}-${Date.now()}.json`
  a.click()
  URL.revokeObjectURL(url)
}
