// utils/ai.js - AI API 调用封装
// 支持流式 & 非流式模式，带重试和错误处理

const getApp_ = () => getApp()

// 请求缓存：避免 5 秒内重复请求相同内容
let _lastReqKey = ''
let _lastReqTime = 0
const DEDUP_WINDOW_MS = 5000

/**
 * 调用 AI Chat API（OpenAI 兼容接口）
 * @param {Array} messages - [{role: 'user'|'assistant'|'system', content: '...'}]
 * @param {Function} onChunk - 流式回调（传入则使用流式，否则一次性返回）
 * @returns {Promise<string>}
 */
function callAI(messages, onChunk = null) {
  const app = getApp_()
  const apiKey = app.globalData.apiKey
  const apiBase = app.globalData.apiBase.replace(/\/$/, '')
  const model = app.globalData.apiModel

  if (!apiKey) {
    return Promise.reject(new Error('请先在「设置」页面填写 API Key'))
  }

  const url = `${apiBase}/chat/completions`

  // 构建请求头
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  }

  // MiniMax 特殊处理：添加请求 ID
  if (apiBase.includes('minimax.chat')) {
    headers['X-Request-Id'] = `wx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const requestData = {
    model,
    messages,
    max_tokens: 4096,
    temperature: 0.7,
    stream: !!onChunk
  }

  return new Promise((resolve, reject) => {
    // 节流去重（仅对非流式请求生效）
    if (!onChunk) {
      const reqKey = JSON.stringify({ url, messages })
      const now = Date.now()
      if (reqKey === _lastReqKey && now - _lastReqTime < DEDUP_WINDOW_MS) {
        reject(new Error('请求过于频繁，请稍后再试'))
        return
      }
      _lastReqKey = reqKey
      _lastReqTime = now
    }

    wx.request({
      url,
      method: 'POST',
      header: headers,
      data: requestData,
      success(res) {
        if (res.statusCode === 200 && res.data.choices && res.data.choices[0]) {
          const content = res.data.choices[0].message.content || ''
          // 追加 usage 信息到全局统计（可选）
          if (res.data.usage) {
            try {
              const stats = wx.getStorageSync('ai_stats') || {}
              stats.lastUsage = res.data.usage
              wx.setStorageSync('ai_stats', stats)
            } catch (_) {}
          }
          resolve(content)
        } else if (res.statusCode === 401) {
          reject(new Error('API Key 无效或已过期，请检查设置'))
        } else if (res.statusCode === 429) {
          reject(new Error('请求频率超限，请稍后重试（建议间隔 10 秒以上）'))
        } else if (res.statusCode === 400) {
          const errMsg = res.data?.error?.message || res.data?.error || '请求参数错误'
          reject(new Error(errMsg))
        } else if (res.statusCode === 503) {
          reject(new Error('服务暂时不可用，请稍后重试'))
        } else {
          const errMsg = res.data?.error?.message || `HTTP ${res.statusCode}`
          reject(new Error(errMsg))
        }
      },
      fail(err) {
        const msg = err.errMsg || ''
        if (msg.includes('ERR_CONNECTION') || msg.includes('timeout')) {
          reject(new Error('网络连接失败，请检查网络或 API 地址是否正确'))
        } else if (msg.includes('abort')) {
          reject(new Error('请求已取消'))
        } else {
          reject(new Error(msg || '网络请求失败'))
        }
      }
    })
  })
}

/**
 * 带重试的 AI 调用（自动重试 1 次）
 * @param {Array} messages
 * @param {Function} onChunk
 * @param {number} retries
 */
async function callAIWithRetry(messages, onChunk = null, retries = 1) {
  try {
    return await callAI(messages, onChunk)
  } catch (err) {
    if (retries > 0 && _isRetryableError(err)) {
      await _sleep(1500) // 退避 1.5 秒
      return callAIWithRetry(messages, onChunk, retries - 1)
    }
    throw err
  }
}

function _isRetryableError(err) {
  const msg = err.message || ''
  return msg.includes('429') || msg.includes('频率') || msg.includes('不可用') || msg.includes('超时')
}

function _sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

/**
 * 代码生成专用调用
 * @param {string} desc - 用户描述的需求
 * @param {string} lang - 目标语言
 */
function generateCode(desc, lang = '自动识别') {
  const systemPrompt = `你是一个专业的编程助手。用户会描述他们需要的代码功能，你需要生成清晰、可运行的代码。
要求：
1. 代码质量高，有适当中文注释
2. 用目标语言：${lang}
3. 回复格式：先用 1-2 句话简述实现思路，然后给出完整代码（用 \`\`\`语言 ... \`\`\` 包裹）
4. 如果需求不明确，先给出最常见的实现方案`

  return callAI([
    { role: 'system', content: systemPrompt },
    { role: 'user', content: desc }
  ])
}

/**
 * 代码解释/审查专用调用
 * @param {string} code - 要解释的代码
 * @param {string} mode - 'explain'|'review'
 */
function analyzeCode(code, mode = 'explain') {
  const prompts = {
    explain: `请解释以下代码的功能和实现逻辑，用通俗易懂的中文说明：
1. **总体功能**：这段代码做什么
2. **逐步解析**：关键部分如何工作
3. **注意事项**：有什么需要特别注意的点

代码：
\`\`\`
${code}
\`\`\``,
    review: `请对以下代码进行专业的代码审查，指出：
1. **潜在问题**：可能的 bug、边界情况、安全问题
2. **优化建议**：性能、可读性、最佳实践
3. **改进版本**：给出优化后的代码（如有明显改进空间）

代码：
\`\`\`
${code}
\`\`\``
  }

  return callAI([
    { role: 'system', content: '你是一个经验丰富的高级工程师，擅长代码审查和技术讲解。用中文回复，结构清晰。' },
    { role: 'user', content: prompts[mode] }
  ])
}

/**
 * 编程问答
 * @param {Array} history - 对话历史
 * @param {string} question - 最新问题
 */
function askQuestion(history, question) {
  const messages = [
    {
      role: 'system',
      content: '你是一个专业的编程助手，擅长解答各类编程问题。回复简洁准确，必要时给出代码示例。用中文回复。'
    },
    ...history,
    { role: 'user', content: question }
  ]
  return callAI(messages)
}

module.exports = {
  callAI,
  callAIWithRetry,
  generateCode,
  analyzeCode,
  askQuestion
}
