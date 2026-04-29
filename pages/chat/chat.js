// pages/chat/chat.js
const ai = require('../../utils/ai')
const helper = require('../../utils/helper')

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false,
    scrollTo: 'msg-bottom',
    suggestions: [
      'Python 和 JavaScript 的主要区别是什么？',
      '什么是闭包？举个例子说明',
      'REST API 和 GraphQL 怎么选？',
      '解释一下 async/await 的工作原理',
      '如何优化 SQL 查询性能？',
      'Git 的常用命令有哪些？'
    ],
    currentModel: '',
    showShortcuts: true
  },

  _msgId: 0,

  onLoad() {
    // 获取当前使用的模型
    const app = getApp()
    this.setData({ currentModel: app.globalData.apiModel || 'MiniMax-M2.7' })
  },

  onShow() {
    // 从本地存储恢复对话
    const savedMessages = wx.getStorageSync('chat_messages') || []
    if (savedMessages.length > 0) {
      this._msgId = savedMessages[savedMessages.length - 1].id || 0
      this.setData({ messages: savedMessages, showShortcuts: savedMessages.length === 0 })
    }
  },

  onHide() {
    // 保存对话到本地
    if (this.data.messages.length > 0) {
      wx.setStorageSync('chat_messages', this.data.messages)
    }
  },

  newId() {
    return ++this._msgId
  },

  _buildMsg(role, content) {
    return {
      id: this.newId(),
      role,
      content,
      segments: helper.parseMessage(content),
      time: helper.formatTime(Date.now())
    }
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value })
  },

  useSuggestion(e) {
    const text = e.currentTarget.dataset.text
    this.setData({ inputText: text, showShortcuts: false }, () => {
      this.send()
    })
  },

  async send() {
    const text = this.data.inputText.trim()
    if (!text || this.data.loading) return

    const userMsg = this._buildMsg('user', text)
    const loadingMsg = { id: this.newId(), role: 'loading', content: '' }
    const newMessages = [...this.data.messages, userMsg, loadingMsg]
    this.setData({ messages: newMessages, inputText: '', loading: true, scrollTo: 'msg-bottom', showShortcuts: false })

    const history = this.data.messages
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role, content: m.content }))

    try {
      const reply = await ai.askQuestion(history, text)
      const aiMsg = this._buildMsg('assistant', reply)
      const msgs = this.data.messages.filter(m => m.role !== 'loading')
      msgs.push(aiMsg)
      this.setData({ messages: msgs, scrollTo: `msg-${aiMsg.id}` })
      
      // 更新统计
      this._updateStats('totalChats')
      
      // 保存对话
      wx.setStorageSync('chat_messages', msgs)
    } catch (err) {
      const errMsg = this._buildMsg('assistant', `❌ 出错了：${err.message}`)
      const msgs = this.data.messages.filter(m => m.role !== 'loading')
      msgs.push(errMsg)
      this.setData({ messages: msgs })
    } finally {
      this.setData({ loading: false })
    }
  },

  _updateStats(key) {
    const stats = wx.getStorageSync('ai_stats') || { totalChats: 0, totalCodes: 0, totalViews: 0 }
    stats[key] = (stats[key] || 0) + 1
    wx.setStorageSync('ai_stats', stats)
  },

  copyMsg(e) {
    wx.setClipboardData({
      data: e.currentTarget.dataset.content,
      success() {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  copyCode(e) {
    wx.setClipboardData({
      data: e.currentTarget.dataset.code,
      success() {
        wx.showToast({ title: '代码已复制', icon: 'success' })
      }
    })
  },

  clearChat() {
    wx.showModal({
      title: '清空对话',
      content: '确定清空所有对话记录吗？',
      confirmColor: '#ef4444',
      success: (res) => {
        if (res.confirm) {
          this.setData({ messages: [], showShortcuts: true })
          this._msgId = 0
          wx.removeStorageSync('chat_messages')
        }
      }
    })
  },

  exportChat() {
    const text = helper.exportChat(this.data.messages)
    if (!text) {
      wx.showToast({ title: '暂无对话内容', icon: 'none' })
      return
    }
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({ title: '对话已复制到剪贴板', icon: 'success', duration: 2000 })
      }
    })
  },

  // 新增：分享对话
  shareChat() {
    const text = helper.exportChat(this.data.messages)
    if (!text) {
      wx.showToast({ title: '暂无对话内容', icon: 'none' })
      return
    }
    wx.showModal({
      title: '分享对话',
      content: '对话内容已复制到剪贴板，是否发送给朋友？',
      confirmText: '复制',
      success: (res) => {
        if (res.confirm) {
          wx.setClipboardData({
            data: text,
            success() {
              wx.showToast({ title: '已复制', icon: 'success' })
            }
          })
        }
      }
    })
  },

  // 新增：快速添加代码问题
  quickAskCode() {
    wx.showModal({
      title: '快捷提问',
      content: '你想问什么类型的代码问题？',
      confirmText: '代码生成',
      cancelText: '代码解释',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({ url: '/pages/codegen/codegen' })
        } else if (res.cancel) {
          wx.navigateTo({ url: '/pages/codeview/codeview?mode=explain' })
        }
      }
    })
  }
})
