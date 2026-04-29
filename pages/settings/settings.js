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
      { id: 'Auto', name: 'Auto', desc: '自动选择最优模型' },
      { id: 'GLM-5v-Turbo', name: 'GLM-5v-Turbo', desc: '智谱glm-5v-turbo' },
      { id: 'GLM-5.0-Turbo', name: 'GLM-5.0-Turbo', desc: '智谱glm-5.0-turbo' },
      { id: 'GLM-5.0', name: 'GLM-5.0', desc: '智谱glm-5.0' },
      { id: 'GLM-4.7', name: 'GLM-4.7', desc: '智谱glm-4.7' },
      { id: 'Kimi-K2.5', name: 'Kimi-K2.5', desc: '月之暗面kimi-k2.5' },
      { id: 'Kimi-K2-Thinking', name: 'Kimi-K2-Thinking', desc: '月之暗面kimi-k2-thinking' },
      { id: 'MiniMax-M2.7', name: 'MiniMax-M2.7', desc: 'MiniMax-M2.7' },
      { id: 'DeepSeek-V3.2', name: 'DeepSeek-V3.2', desc: 'DeepSeek-V3.2' }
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
