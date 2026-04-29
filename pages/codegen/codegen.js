// pages/codegen/codegen.js
const ai = require('../../utils/ai')

Page({
  data: {
    desc: '',
    selectedLang: '自动识别',
    langs: ['自动识别', 'Python', 'JavaScript', 'TypeScript', 'Java', 'Go', 'C++', 'Rust', 'Swift', 'Kotlin', 'PHP', 'SQL', 'Shell'],
    result: '',
    loading: false,
    error: '',
    currentModel: '',
    generateCount: 0
  },

  onLoad(options) {
    const app = getApp()
    this.setData({ 
      currentModel: app.globalData.apiModel || 'MiniMax-M2.7'
    })
    if (options.lang) {
      this.setData({ selectedLang: options.lang })
    }
  },

  onDescInput(e) {
    this.setData({ desc: e.detail.value })
  },

  selectLang(e) {
    this.setData({ selectedLang: e.currentTarget.dataset.lang })
  },

  async generate() {
    const { desc, selectedLang } = this.data
    if (!desc.trim()) return

    this.setData({ loading: true, error: '', result: '' })
    try {
      const result = await ai.generateCode(desc, selectedLang)
      this.setData({ 
        result,
        generateCount: this.data.generateCount + 1
      })
      
      // 更新统计
      const stats = wx.getStorageSync('ai_stats') || { totalChats: 0, totalCodes: 0, totalViews: 0 }
      stats.totalCodes = (stats.totalCodes || 0) + 1
      wx.setStorageSync('ai_stats', stats)
    } catch (err) {
      this.setData({ error: err.message || '生成失败，请检查 API Key 和网络' })
    } finally {
      this.setData({ loading: false })
    }
  },

  regenerate() {
    this.generate()
  },

  goReview() {
    const { result } = this.data
    if (!result) return
    const app = getApp()
    app.globalData.pendingCode = result
    wx.navigateTo({ url: '/pages/codeview/codeview?mode=review&from=codegen' })
  },

  goExplain() {
    const { result } = this.data
    if (!result) return
    const app = getApp()
    app.globalData.pendingCode = result
    wx.navigateTo({ url: '/pages/codeview/codeview?mode=explain&from=codegen' })
  },

  copyResult() {
    wx.setClipboardData({
      data: this.data.result,
      success() {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  clear() {
    wx.showModal({
      title: '清空',
      content: '确定清空当前内容吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ desc: '', result: '', error: '', generateCount: 0 })
        }
      }
    })
  },

  // 分享代码
  shareCode() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  }
})
