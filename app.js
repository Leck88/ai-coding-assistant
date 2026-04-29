// app.js
App({
  onLaunch() {
    // 默认使用 MiniMax AI
    const apiKey = wx.getStorageSync('ai_api_key') || ''
    const apiBase = wx.getStorageSync('ai_api_base') || 'https://api.minimax.chat/v1'
    const apiModel = wx.getStorageSync('ai_api_model') || 'MiniMax-M2.7'
    const customModel = wx.getStorageSync('ai_custom_model') || ''
    this.globalData.apiKey = apiKey
    this.globalData.apiBase = apiBase
    this.globalData.apiModel = apiModel
    this.globalData.customModel = customModel
  },
  globalData: {
    apiKey: '',
    apiBase: 'https://api.minimax.chat/v1',
    apiModel: 'MiniMax-M2.7',
    customModel: ''
  }
})
