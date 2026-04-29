// utils/helper.js - 工具辅助函数

/**
 * 解析 Markdown 风格的消息，将代码块分离
 * 返回结构化的消息段落数组，方便渲染
 * @param {string} text
 * @returns {Array} [{type: 'text'|'code', content: string, lang?: string}]
 */
function parseMessage(text) {
  if (!text) return [{ type: 'text', content: '' }]

  const segments = []
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g
  let lastIndex = 0
  let match

  while ((match = codeBlockRegex.exec(text)) !== null) {
    // 代码块之前的文字
    if (match.index > lastIndex) {
      const before = text.slice(lastIndex, match.index).trim()
      if (before) {
        segments.push({ type: 'text', content: before })
      }
    }
    // 代码块本身
    segments.push({
      type: 'code',
      lang: match[1] || 'plaintext',
      content: match[2].trim()
    })
    lastIndex = match.index + match[0].length
  }

  // 代码块之后的文字
  if (lastIndex < text.length) {
    const after = text.slice(lastIndex).trim()
    if (after) {
      segments.push({ type: 'text', content: after })
    }
  }

  if (segments.length === 0) {
    segments.push({ type: 'text', content: text })
  }

  return segments
}

/**
 * 截断长文本，用于预览展示
 * @param {string} text
 * @param {number} maxLen
 */
function truncate(text, maxLen = 100) {
  if (!text) return ''
  return text.length > maxLen ? text.slice(0, maxLen) + '...' : text
}

/**
 * 格式化时间戳为可读字符串
 * @param {number} ts - milliseconds timestamp
 */
function formatTime(ts) {
  const d = new Date(ts)
  const pad = n => String(n).padStart(2, '0')
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * 对话历史导出为纯文本
 * @param {Array} messages
 */
function exportChat(messages) {
  return messages
    .filter(m => m.role !== 'loading')
    .map(m => {
      const role = m.role === 'user' ? '我' : 'AI'
      return `[${role}]\n${m.content}`
    })
    .join('\n\n---\n\n')
}

module.exports = { parseMessage, truncate, formatTime, exportChat }
