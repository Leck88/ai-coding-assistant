// utils/ai.js - AI API 调用封装

const getApp_ = () => getApp()

/**
 * 调用 AI Chat API（OpenAI 兼容接口）
 * @param {Array} messages - [{role: 'user'|'assistant'|'system', content: '...'}]
 * @param {Function} onChunk - 流式回调（可选，传入则使用流式，否则一次性返回）
 * @returns {Promise<string>}
 */
function callAI(messages, onChunk = null) {
  const app = getApp_()
  const apiKey = app.globalData.apiKey
  const apiBase = app.globalData.apiBase.replace(/\/$/, '')
  const model = app.globalData.apiModel

  if (!apiKey) {
    return Promise.reject(new Error('请先在设置页面填写 API Key'))
  }

  const url = `${apiBase}/chat/completions`

  // 构建请求头
  const headers = {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${apiKey}`
  }

  // MiniMax 特殊处理：如果 API Base 是 minimax.chat，添加必要的 header
  if (apiBase.includes('minimax.chat')) {
    // MiniMax API 可能需要额外的配置，根据实际情况调整
    headers['X-Request-Id'] = `wx_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  return new Promise((resolve, reject) => {
    let result = ''

    wx.request({
      url,
      method: 'POST',
      header: headers,
      data: {
        model,
        messages,
        max_tokens: 2048,
        temperature: 0.7,
        stream: false
      },
      success(res) {
        // 处理 MiniMax 可能的错误响应
        if (res.statusCode === 200 && res.data.choices && res.data.choices[0]) {
          result = res.data.choices[0].message.content || ''
          resolve(result)
        } else if (res.statusCode === 401) {
          reject(new Error('API Key 无效，请检查是否正确'))
        } else if (res.statusCode === 429) {
          reject(new Error('请求过于频繁，请稍后再试'))
        } else if (res.statusCode === 400) {
          const errMsg = res.data?.error?.message || res.data?.error || '请求参数错误'
          reject(new Error(errMsg))
        } else {
          const errMsg = res.data?.error?.message || `HTTP ${res.statusCode}`
          reject(new Error(errMsg))
        }
      },
      fail(err) {
        // 判断是否是网络问题
        if (err.errMsg && err.errMsg.includes('ERR_CONNECTION')) {
          reject(new Error('网络连接失败，请检查网络或 API 地址'))
        } else {
          reject(new Error(err.errMsg || '网络请求失败'))
        }
      }
    })
  })
}

/**
 * 代码生成专用调用
 * @param {string} desc - 用户描述的需求
 * @param {string} lang - 目标语言
 */
function generateCode(desc, lang = '自动识别') {
  const systemPrompt = `你是一个专业的编程助手。用户会描述他们需要的代码功能，你需要生成清晰、可运行的代码。
要求：
1. 代码质量高，有适当注释
2. 用目标语言：${lang}
3. 回复格式：先用1-2句话简述实现思路，然后给出完整代码（用 \`\`\`语言 ... \`\`\` 包裹）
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
3. **改进版本**：给出优化后的代码（如果有明显改进空间）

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
  generateCode,
  analyzeCode,
  askQuestion
}
