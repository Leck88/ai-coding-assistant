// pages/index/index.js
Page({
  data: {
    langs: ['Python', 'JavaScript', 'TypeScript', 'Java', 'Go', 'C++', 'Swift', 'Kotlin', 'SQL', 'Rust'],
    currentModel: '',
    currentPlatform: '',
    hasApiKey: false,
    stats: {
      totalChats: 0,
      totalCodes: 0,
      totalViews: 0
    }
  },

  onShow() {
    const app = getApp()
    const apiKey = app.globalData.apiKey
    const apiModel = app.globalData.apiModel || 'MiniMax-M2.7'
    const apiBase = app.globalData.apiBase || ''
    
    // 获取统计数据
    const stats = wx.getStorageSync('ai_stats') || { totalChats: 0, totalCodes: 0, totalViews: 0 }
    
    // 获取平台名称
    let platformName = 'MiniMax'
    if (apiBase.includes('deepseek')) platformName = 'DeepSeek'
    else if (apiBase.includes('groq')) platformName = 'Groq'
    else if (apiBase.includes('volcengine') || apiBase.includes('volces')) platformName = '火山引擎'
    else if (apiBase.includes('openai')) platformName = 'OpenAI'
    
    this.setData({
      currentModel: apiModel,
      currentPlatform: platformName,
      hasApiKey: !!apiKey,
      stats: stats
    })
  },

  goCodegen() {
    wx.navigateTo({ url: '/pages/codegen/codegen' })
  },

  goCodegenWithLang(e) {
    const lang = e.currentTarget.dataset.lang
    wx.navigateTo({ url: `/pages/codegen/codegen?lang=${lang}` })
  },

  goCodeview(e) {
    const mode = e.currentTarget.dataset.mode
    wx.navigateTo({ url: `/pages/codeview/codeview?mode=${mode}` })
  },

  goChat() {
    wx.switchTab({ url: '/pages/chat/chat' })
  },

  goSettings() {
    wx.switchTab({ url: '/pages/settings/settings' })
  },

  // 刷新状态
  onPullDownRefresh() {
    this.onShow()
    wx.stopPullDownRefresh()
  }
})
