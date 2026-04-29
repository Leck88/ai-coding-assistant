// pages/codeview/codeview.js
const ai = require('../../utils/ai')

Page({
  data: {
    mode: 'explain',  // 'explain' | 'review'
    code: '',
    result: '',
    loading: false,
    error: '',
    currentModel: '',
    analyzeCount: 0
  },

  onLoad(options) {
    const app = getApp()
    this.setData({ 
      currentModel: app.globalData.apiModel || 'MiniMax-M2.7'
    })
    if (options.mode) {
      this.setData({ mode: options.mode })
    }
    if (options.from === 'codegen') {
      if (app.globalData.pendingCode) {
        this.setData({ code: app.globalData.pendingCode })
        app.globalData.pendingCode = null
      }
    }
  },

  switchMode(e) {
    const mode = e.currentTarget.dataset.mode
    this.setData({ mode, result: '', error: '' })
  },

  onCodeInput(e) {
    this.setData({ code: e.detail.value })
  },

  pasteCode() {
    wx.getClipboardData({
      success: (res) => {
        this.setData({ code: res.data })
        wx.showToast({ title: '已粘贴', icon: 'success' })
      }
    })
  },

  clearCode() {
    wx.showModal({
      title: '清空',
      content: '确定清空代码和分析结果吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({ code: '', result: '', error: '', analyzeCount: 0 })
        }
      }
    })
  },

  async analyze() {
    const { code, mode } = this.data
    if (!code.trim()) return

    this.setData({ loading: true, error: '', result: '' })
    try {
      const result = await ai.analyzeCode(code, mode)
      this.setData({ 
        result,
        analyzeCount: this.data.analyzeCount + 1
      })
      
      // 更新统计
      const stats = wx.getStorageSync('ai_stats') || { totalChats: 0, totalCodes: 0, totalViews: 0 }
      stats.totalViews = (stats.totalViews || 0) + 1
      wx.setStorageSync('ai_stats', stats)
    } catch (err) {
      this.setData({ error: err.message || '分析失败，请检查 API Key 和网络' })
    } finally {
      this.setData({ loading: false })
    }
  },

  copyResult() {
    wx.setClipboardData({
      data: this.data.result,
      success() {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  // 切换到另一模式
  toggleTo(mode) {
    const { code } = this.data
    const app = getApp()
    app.globalData.pendingCode = code
    wx.navigateTo({ url: `/pages/codeview/codeview?mode=${mode}&from=codeview` })
  }
})
