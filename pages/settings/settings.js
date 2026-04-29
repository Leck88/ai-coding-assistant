// pages/settings/settings.js
const ai = require('../../utils/ai')

Page({
  data: {
    apiKey: '',
    apiBase: 'https://api.minimax.chat/v1',
    selectedModel: 'MiniMax-M2.7',
    customModel: '',
    showKey: false,
    testing: false,
    hasKey: false,
    showModelPicker: false,
    models: [
      { id: 'auto', name: 'Auto', desc: '由 API 平台自动选择最优模型' },
      { id: 'glm-4-plus', name: 'GLM-4 Plus', desc: '智谱 GLM-4 Plus（推荐，国内稳定）' },
      { id: 'glm-4-flash', name: 'GLM-4 Flash', desc: '智谱 GLM-4 Flash（高速低价）' },
      { id: 'qwen-turbo', name: 'Qwen Turbo', desc: '阿里通义千问 Turbo（国内直连）' },
      { id: 'qwen-plus', name: 'Qwen Plus', desc: '阿里通义千问 Plus' },
      { id: 'kimi-ease', name: 'Kimi ease', desc: '月之暗面 Kimi ease（长文本强）' },
      { id: 'deepseek-chat', name: 'DeepSeek V3', desc: 'DeepSeek DeepSeek-V3（高性价比）' },
      { id: 'deepseek-coder', name: 'DeepSeek Coder', desc: 'DeepSeek Coder（代码专项）' },
      { id: 'gpt-4o', name: 'GPT-4o', desc: 'OpenAI GPT-4o（需境外网络）' },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', desc: 'OpenAI GPT-4o Mini（轻量快速）' },
      { id: 'claude-3-5-haiku', name: 'Claude 3.5 Haiku', desc: 'Anthropic Claude 3.5 Haiku' },
      { id: 'llama-3.1-70b', name: 'Llama 3.1 70B', desc: 'Meta Llama 3.1 70B（Groq 免费）' },
      { id: 'moonshot-v1-32k', name: 'Moonshot V1 32K', desc: 'Moonshot（月之暗面）32K 上下文' },
      { id: 'custom', name: '自定义模型', desc: '使用自定义模型名称' }
    ],
    platforms: [
      { name: 'MiniMax', desc: 'platform.minimax.chat', base: 'https://api.minimax.chat/v1', model: 'MiniMax-M2.7' },
      { name: 'DeepSeek', desc: 'platform.deepseek.com', base: 'https://api.deepseek.com/v1', model: 'deepseek-chat' },
      { name: 'OpenAI 官方', desc: 'platform.openai.com', base: 'https://api.openai.com/v1', model: 'gpt-4o' },
      { name: 'Groq', desc: 'console.groq.com', base: 'https://api.groq.com/openai/v1', model: 'llama-3.1-70b-versatile' },
      { name: '火山引擎 (字节)', desc: 'console.volcengine.com', base: 'https://ark.cn-beijing.volces.com/api/v3', model: 'doubao-pro-32k' }
    ]
  },

  onShow() {
    const app = getApp()
    // 如果没有存储过配置，默认使用 MiniMax-M2.7
    let savedBase = app.globalData.apiBase || 'https://api.minimax.chat/v1'
    let savedModel = app.globalData.apiModel || 'MiniMax-M2.7'
    let savedCustom = app.globalData.customModel || ''
    this.setData({
      apiKey: app.globalData.apiKey || '',
      apiBase: savedBase,
      selectedModel: savedModel,
      customModel: savedCustom,
      hasKey: !!app.globalData.apiKey
    })
  },

  onApiKeyInput(e)   { this.setData({ apiKey: e.detail.value }) },
  onApiBaseInput(e)  { this.setData({ apiBase: e.detail.value }) },
  onCustomModelInput(e) { this.setData({ customModel: e.detail.value }) },
  stopPropagation()  {},

  toggleKey() {
    this.setData({ showKey: !this.data.showKey })
  },

  // 切换模型选择器
  toggleModelPicker() {
    this.setData({ showModelPicker: !this.data.showModelPicker })
  },

  // 选择内置模型
  selectModel(e) {
    const modelId = e.currentTarget.dataset.id
    this.setData({ 
      selectedModel: modelId,
      customModel: '',
      showModelPicker: false
    })
  },

  // 选择自定义模型
  useCustomModel() {
    const { customModel } = this.data
    if (customModel && customModel.trim()) {
      this.setData({ 
        selectedModel: customModel.trim(),
        showModelPicker: false
      })
    } else {
      wx.showToast({ title: '请输入自定义模型名称', icon: 'none' })
    }
  },

  // 一键选择平台
  selectPlatform(e) {
    const index = e.currentTarget.dataset.index
    const platform = this.data.platforms[index]
    if (platform) {
      this.setData({
        apiBase: platform.base,
        selectedModel: platform.model
      })
      wx.showToast({
        title: `已选择 ${platform.name}`,
        icon: 'success'
      })
    }
  },

  save() {
    const { apiKey, apiBase, selectedModel, customModel } = this.data
    if (!apiKey.trim()) {
      wx.showToast({ title: '请填写 API Key', icon: 'none' })
      return
    }
    const model = selectedModel || customModel || 'MiniMax-M2.7'
    const base = apiBase.trim() || 'https://api.minimax.chat/v1'

    // 存储
    wx.setStorageSync('ai_api_key', apiKey.trim())
    wx.setStorageSync('ai_api_base', base)
    wx.setStorageSync('ai_api_model', model)
    wx.setStorageSync('ai_custom_model', customModel || '')

    // 更新全局
    const app = getApp()
    app.globalData.apiKey = apiKey.trim()
    app.globalData.apiBase = base
    app.globalData.apiModel = model
    app.globalData.customModel = customModel || ''

    this.setData({ hasKey: true })
    wx.showToast({ title: '保存成功', icon: 'success' })
  },

  async testConnection() {
    this.save()
    this.setData({ testing: true })
    try {
      const result = await ai.callAI([
        { role: 'user', content: '你好，请用一句话确认你能正常工作。' }
      ])
      wx.showModal({
        title: '✅ 连接成功',
        content: result.slice(0, 100),
        showCancel: false,
        confirmText: '好的'
      })
    } catch (err) {
      wx.showModal({
        title: '❌ 连接失败',
        content: err.message || '请检查 API Key 和网络',
        showCancel: false,
        confirmColor: '#ef4444',
        confirmText: '知道了'
      })
    } finally {
      this.setData({ testing: false })
    }
  }
})
