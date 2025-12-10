# Markdown 批注系统

一个功能完善、交互优雅的 Vue3 Markdown 批注系统，支持智能文本选取、批注管理、双向锚定和自定义对话框。

## ✨ 核心特性

### 1. 智能文本选取与标注
- **灵活选取**: 支持在整个 viewer 区域松开鼠标完成选择
- **跨元素支持**: 可选择跨越多个段落、列表的文本
- **视觉反馈**: 选中文本实时高亮（蓝色脉动效果）
- **智能定位**: 批注输入框自动定位在选中文本附近
- **可拖拽输入框**: 支持拖动调整输入框位置，带边界检测

### 2. 批注数据管理
- **侧边栏展示**: 卡片式设计，显示原文、批注、时间
- **实时编辑**: 支持直接编辑批注内容（Ctrl+Enter 快速保存）
- **批量操作**: 一键清空所有批注
- **自动排序**: 按创建时间倒序排列
- **状态同步**: 批注与原文双向同步更新

### 3. 双向锚定与导航
- **批注 → 原文**: 点击批注卡片跳转到原文标记位置
- **原文 → 批注**: 点击原文标记跳转到对应批注卡片
- **平滑动画**: 使用 smooth scroll 和高亮闪烁效果
- **状态指示**: 激活状态的批注卡片高亮显示

### 4. 美观的对话框系统
- **自定义对话框**: 替代浏览器默认 confirm/alert
- **居中显示**: 始终显示在页面正中间
- **类型丰富**: 支持确认框和提示框
- **危险提示**: 删除等操作使用红色按钮警示
- **平滑动画**: 弹出、消失动画效果
- **响应式设计**: 移动端自适应布局

### 5. 数据持久化
- **自动保存**: 使用 LocalStorage 自动保存所有数据
- **格式解析**: 自动解析 `<mark_N>` 标签恢复批注
- **数据导出**: 支持导出为 JSON 格式
- **错误处理**: 存储空间不足时友好提示

### 6. 源码编辑
- **全屏编辑器**: 模态框编辑 Markdown 源码
- **实时预览**: 保存后即时更新渲染内容
- **标记保留**: 编辑时保留 `<mark_N>` 标签

## 🏗️ 项目架构

### 目录结构
```
markdown-annotation-system/
├── src/
│   ├── components/
│   │   ├── AppHeader.vue              # 顶部导航栏
│   │   ├── ConfirmDialog.vue          # 自定义确认对话框
│   │   ├── EditModal.vue              # 源码编辑模态框
│   │   ├── Annotation/
│   │   │   ├── AnnotationCard.vue     # 批注卡片组件
│   │   │   ├── AnnotationInputBox.vue # 批注输入框
│   │   │   └── AnnotationSidebar.vue  # 批注侧边栏
│   │   └── Markdown/
│   │       ├── MarkdownRenderer.vue   # Markdown 渲染器
│   │       └── MarkdownViewer.vue     # Markdown 查看器容器
│   ├── composables/
│   │   ├── useDialog.js               # 对话框管理
│   │   ├── useDrag.js                 # 拖拽功能
│   │   ├── useMarkdown.js             # Markdown 处理
│   │   └── useTextSelection.js        # 文本选择逻辑
│   ├── stores/
│   │   └── annotationStore.js         # Pinia 状态管理
│   ├── utils/
│   │   ├── dateFormat.js              # 日期格式化
│   │   └── fileExport.js              # 文件导出
│   ├── constants/
│   │   └── sampleContent.js           # 示例内容
│   ├── App.vue                        # 根组件
│   ├── main.js                        # 应用入口
│   └── style.css                      # 全局样式
├── index.html                         # HTML 模板
├── vite.config.js                     # Vite 配置
├── package.json                       # 项目配置
└── README.md                          # 项目文档
```

### 技术栈
- **Vue 3.4+** - 组合式 API，<script setup> 语法
- **Pinia 2.1+** - 轻量级状态管理
- **Marked 11.0+** - Markdown 解析器
- **DOMPurify 3.0+** - HTML 安全清理
- **Vite 5.0+** - 下一代前端构建工具

## 🔧 核心逻辑说明

### 文本选择流程
```
用户选择文本
    ↓
handleMouseUp (MarkdownViewer)
    ↓
handleTextSelection (useTextSelection)
    ├─ 验证选区有效性
    ├─ 检查是否在已标记区域
    ├─ 添加临时高亮
    └─ 返回选择信息
    ↓
显示批注输入框（智能定位）
    ↓
用户输入批注
    ↓
confirmAnnotation
    ├─ 在 Markdown 源码中插入 <mark_N> 标签
    ├─ 更新 store
    ├─ 保存到 LocalStorage
    └─ 重新渲染
```

### 双向锚定机制
```
点击批注卡片
    ↓
setActiveAnnotation (store)
    ↓
dispatch scrollToMark 事件
    ↓
handleScrollToMark (MarkdownViewer)
    ↓
滚动到标记位置 + 高亮闪烁

点击原文标记
    ↓
handleMarkClick (全局函数)
    ↓
setActiveAnnotation (store)
    ↓
dispatch scrollToAnnotation 事件
    ↓
handleScrollToAnnotation (AnnotationSidebar)
    ↓
滚动到批注卡片 + 高亮闪烁
```

### 对话框系统
```
组件调用 useDialog()
    ↓
confirm() / alert()
    ↓
更新 dialogState (响应式)
    ↓
ConfirmDialog 组件显示
    ↓
用户操作
    ↓
resolve Promise
    ↓
对话框关闭
```

### 数据持久化策略
```
操作触发
    ↓
更新 store 状态
    ↓
自动触发 saveToLocalStorage
    ↓
存储到 localStorage
    ├─ annotations (JSON)
    └─ markdownContent (String)

页面加载
    ↓
loadFromLocalStorage
    ↓
解析 <mark_N> 标签
    ↓
重建批注数据
```

## 📦 快速开始

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
访问 http://localhost:3000

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 📖 使用指南

### 添加批注
1. 在文档中选择要标注的文本（可跨段落）
2. 在弹出的输入框中输入批注内容
3. 点击"确认"或按 `Ctrl+Enter` 保存
4. 输入框支持拖拽调整位置

### 管理批注
- **查看**: 右侧边栏卡片式展示所有批注
- **编辑**: 点击批注卡片的"编辑"按钮，支持 `Ctrl+Enter` 快速保存
- **删除**: 点击"删除"按钮（需确认，会同时移除原文标记）
- **清空**: 顶部"清空"按钮清除所有批注（需确认）

### 双向导航
- **查看原文**: 点击批注卡片跳转到原文位置
- **查看批注**: 点击原文黄色标记跳转到对应批注
- 两种跳转都有平滑滚动和高亮闪烁效果

### 编辑源码
1. 点击顶部"编辑源码"按钮
2. 在全屏编辑器中修改 Markdown
3. 保存后自动解析 `<mark_N>` 标签重建批注

### 数据管理
- **加载示例**: 点击顶部"加载示例"按钮（会提示确认）
- **导出数据**: 点击"导出"按钮下载 JSON 文件
- **自动保存**: 所有操作自动保存到 LocalStorage

## 🔧 核心 API

### useAnnotationStore

```javascript
import { useAnnotationStore } from '@/stores/annotationStore'

const store = useAnnotationStore()

// 添加批注
store.addAnnotation({
  id: Date.now(),
  markId: 1,
  text: '选中的原文',
  comment: '批注内容'
})

// 更新批注
store.updateAnnotation(id, { comment: '新的批注内容' })

// 删除批注（同时移除原文标记）
store.deleteAnnotation(id)

// 设置激活状态
store.setActiveAnnotation(id)

// 更新 Markdown 内容
store.updateMarkdownContent(content)

// 解析现有批注
store.parseAnnotationsFromMarkdown(content)

// 清空所有批注
store.clearAll()
```

### useDialog

```javascript
import { useDialog } from '@/composables/useDialog'

const { confirm, alert } = useDialog()

// 确认对话框
const confirmed = await confirm('确定要删除吗？')
// 或带配置
const confirmed = await confirm({
  title: '确认删除',
  message: '此操作不可恢复',
  danger: true,
  confirmText: '删除',
  cancelText: '取消'
})

// 提示对话框
await alert('操作成功！')
// 或带配置
await alert({
  title: '提示',
  message: '数据已保存'
})

// 在非组件环境使用（如 store）
import { globalAlert, globalConfirm } from '@/composables/useDialog'
await globalAlert('提示信息')
```

### useTextSelection

```javascript
import { useTextSelection } from '@/composables/useTextSelection'

const { 
  currentSelection,      // 当前选择信息
  handleTextSelection,   // 处理文本选择
  clearSelection,        // 清除选择
  removeTempHighlight    // 移除临时高亮
} = useTextSelection()

// 处理文本选择
const selection = handleTextSelection(containerElement)
if (selection) {
  console.log(selection.text)  // 选中的文本
  console.log(selection.range) // 选区对象
}
```

## 🎨 自定义样式

### 批注标记样式
在 `src/style.css` 中修改：

```css
/* 批注标记样式 */
.annotation-mark {
  background-color: #fff3cd !important;
  border-bottom: 2px solid #ffc107 !important;
  cursor: pointer !important;
}

.annotation-mark:hover {
  background-color: #ffe69c !important;
}

/* 临时选中高亮样式 */
.temp-selection-highlight {
  background-color: #b3d9ff !important;
  box-shadow: 0 0 0 2px rgba(0, 123, 255, 0.2) !important;
}
```

### 对话框样式
在 `src/components/ConfirmDialog.vue` 中的 `<style>` 部分修改

## 🔒 安全性

- ✅ 使用 DOMPurify 清理 HTML，防止 XSS 攻击
- ✅ 仅允许特定的 HTML 标签和属性
- ✅ LocalStorage 数据仅存储在本地浏览器
- ✅ 所有用户输入都经过验证和转义

## 📝 数据格式

### 批注对象结构
```javascript
{
  id: 1670000000000,          // 唯一标识（时间戳）
  markId: 1,                  // 标记序号（递增）
  text: "选中的原文内容",      // 原文文本
  comment: "批注内容",         // 批注文本
  timestamp: 1670000000000    // 创建时间戳
}
```

### Markdown 标记格式
```markdown
这是一段<mark_1>被标注的文本</mark_1>，可以继续<mark_2>添加更多标记</mark_2>。
```

### 导出 JSON 格式
```json
{
  "markdown": "# 标题\n\n这是<mark_1>被标注的文本</mark_1>。",
  "annotations": [
    {
      "id": 1670000000000,
      "markId": 1,
      "text": "被标注的文本",
      "comment": "这是批注内容",
      "timestamp": 1670000000000
    }
  ],
  "exportTime": "2024-01-01T00:00:00.000Z"
}
```

## 🚧 已知限制

1. **跨元素选择**: 跨越多个元素的选择可能无法显示临时高亮（但不影响添加批注）
2. **重复标记**: 不能在已标记的文本上重复标记
3. **文本匹配**: 标记位置基于文本匹配，相同文本可能定位不准确
4. **存储限制**: LocalStorage 有容量限制（通常 5-10MB）

## 🎯 设计亮点

1. **智能选择**: 支持在任意位置松开鼠标完成选择
2. **拖拽体验**: 批注输入框可拖拽，带边界检测
3. **视觉反馈**: 丰富的动画效果和状态提示
4. **响应式设计**: 移动端友好的界面适配
5. **组合式 API**: 逻辑复用和代码组织优雅
6. **类型安全**: 完善的参数验证和错误处理

## 🔮 未来计划

- [ ] 支持批注回复和讨论串
- [ ] 批注分类和标签系统
- [ ] 批注搜索和过滤功能
- [ ] 支持图片、代码块等特殊区域标注
- [ ] 协作批注和实时同步
- [ ] 批注导入导出更多格式（PDF、Word）
- [ ] 移动端手势操作优化
- [ ] 暗黑模式支持

## 🐛 故障排查

### 批注无法保存
- 检查浏览器是否启用 LocalStorage
- 检查存储空间是否已满
- 打开控制台查看错误信息

### 标记定位不准确
- 确保选中的文本在文档中是唯一的
- 避免选择过短的文本（如单个字符）
- 尝试选择更明确的文本段落

### 对话框不显示
- 检查 `ConfirmDialog` 组件是否正确挂载
- 确认 `useDialog` 已正确导入和使用

## 📄 开源协议

MIT License

## 🤝 贡献指南

欢迎提交 Issue 和 Pull Request！

### 开发流程
1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交 Pull Request

### 代码规范
- 使用 Vue 3 组合式 API
- 遵循 ESLint 规则
- 添加必要的注释
- 确保功能测试通过

## 📧 联系方式

如有问题或建议，欢迎通过 Issue 反馈。

---

Made with ❤️ using Vue 3
