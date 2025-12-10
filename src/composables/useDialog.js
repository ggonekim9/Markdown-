import { ref } from 'vue'

const dialogState = ref({
  show: false,
  type: 'confirm',
  title: '提示',
  message: '',
  confirmText: '确定',
  cancelText: '取消',
  danger: false,
  resolve: null,
  reject: null
})

/**
 * 显示确认对话框
 * @param {string|Object} options - 消息文本或配置对象
 * @returns {Promise<boolean>} - 用户确认返回 true，取消返回 false
 */
function confirm(options) {
  const config = typeof options === 'string' 
    ? { message: options } 
    : options

  return new Promise((resolve) => {
    dialogState.value = {
      show: true,
      type: 'confirm',
      title: config.title || '确认',
      message: config.message || '',
      confirmText: config.confirmText || '确定',
      cancelText: config.cancelText || '取消',
      danger: config.danger || false,
      resolve,
      reject: null
    }
  })
}

/**
 * 显示提示对话框
 * @param {string|Object} options - 消息文本或配置对象
 * @returns {Promise<void>}
 */
function alert(options) {
  const config = typeof options === 'string' 
    ? { message: options } 
    : options

  return new Promise((resolve) => {
    dialogState.value = {
      show: true,
      type: 'alert',
      title: config.title || '提示',
      message: config.message || '',
      confirmText: config.confirmText || '确定',
      cancelText: '取消',
      danger: false,
      resolve,
      reject: null
    }
  })
}

/**
 * 处理确认
 */
function handleConfirm() {
  if (dialogState.value.resolve) {
    dialogState.value.resolve(true)
  }
  closeDialog()
}

/**
 * 处理取消
 */
function handleCancel() {
  if (dialogState.value.resolve) {
    dialogState.value.resolve(false)
  }
  closeDialog()
}

/**
 * 关闭对话框
 */
function closeDialog() {
  dialogState.value.show = false
}

/**
 * 全局对话框管理
 */
export function useDialog() {
  return {
    dialogState,
    confirm,
    alert,
    handleConfirm,
    handleCancel,
    closeDialog
  }
}

// 导出全局方法，可在非组件环境使用
export { confirm as globalConfirm, alert as globalAlert }
