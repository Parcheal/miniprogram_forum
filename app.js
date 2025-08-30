// app.js
// 引入 LeanCloud SDK
const AV = require('./libs/av-core-min.js');
const adapters = require('./libs/leancloud-adapters-weapp.js');
const { UserService, UserProfileService } = require('./utils/api.js');

// 设置适配器
AV.setAdapters(adapters);

// 初始化 LeanCloud
AV.init({
  appId: 'jgtT3GyCqPeWTIDfNKaNsLyO-gzGzoHsz',
  appKey: 'uyZERsgcLRLRikQXbNXbIieo',
  serverURL: 'https://jgtt3gyc.lc-cn-n1-shared.com'
});

// 输出配置信息用于调试
console.log('LeanCloud配置:', {
  appId: 'jgtT3GyCqPeWTIDfNKaNsLyO-gzGzoHsz',
  serverURL: 'https://jgtt3gyc.lc-cn-n1-shared.com'
});

App({
  onLaunch(options) {
    console.log('小程序启动:', options);
    
    // 初始化日志系统
    this.initLogs();
    
    // 检查小程序更新
    this.checkUpdate();
    
    // 检查用户登录状态
    this.checkUserLoginStatus();
  },

  onShow(options) {
    console.log('小程序显示:', options);
    // 小程序从后台进入前台显示时触发
  },

  onHide() {
    console.log('小程序隐藏');
    // 小程序从前台进入后台时触发
  },

  onError(msg) {
    console.error('小程序发生脚本错误:', msg);
    // 小程序发生脚本错误时触发
  },

  // 初始化日志系统
  initLogs() {
    try {
      const logs = wx.getStorageSync('logs') || [];
      logs.unshift(Date.now());
      // 保留最近30条日志
      if (logs.length > 30) {
        logs.splice(30);
      }
      wx.setStorageSync('logs', logs);
    } catch (error) {
      console.error('初始化日志失败:', error);
    }
  },

  // 检查小程序更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager();
      
      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          console.log('发现新版本');
        }
      });

      updateManager.onUpdateReady(() => {
        wx.showModal({
          title: '更新提示',
          content: '新版本已经准备好，是否重启应用？',
          success: (res) => {
            if (res.confirm) {
              updateManager.applyUpdate();
            }
          }
        });
      });

      updateManager.onUpdateFailed(() => {
        wx.showToast({
          title: '更新失败',
          icon: 'none'
        });
      });
    }
  },

  // 检查用户登录状态
  async checkUserLoginStatus() {
    try {
      const currentUser = AV.User.current();
      
      if (currentUser) {
        console.log('用户已登录:', currentUser.get('username'));
        
        // 更新全局用户信息
        this.globalData.currentUser = currentUser;
        
        // 检查用户资料是否完整
        await this.checkUserProfile(currentUser);
      } else {
        console.log('用户未登录');
        // 清空全局用户数据
        this.globalData.currentUser = null;
        this.globalData.userProfile = null;
      }
    } catch (error) {
      console.error('检查用户登录状态失败:', error);
    }
  },

  // 检查用户资料是否完整
  async checkUserProfile(user) {
    try {
      const userProfile = await UserProfileService.getUserProfile(user);
      this.globalData.userProfile = userProfile;
      
      if (!userProfile) {
        console.log('用户资料不完整');
        this.globalData.needCompleteProfile = true;
      } else {
        console.log('用户资料完整');
        this.globalData.needCompleteProfile = false;
      }
    } catch (error) {
      console.error('检查用户资料失败:', error);
    }
  },

  // 微信登录
  wxLogin() {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            console.log('微信登录成功，code:', res.code);
            // 在实际项目中，这里应该调用后端接口用code换取openid
            // 这里使用模拟的openid
            const mockOpenid = 'mock_openid_' + Date.now();
            resolve({ code: res.code, openid: mockOpenid });
          } else {
            reject(new Error('微信登录失败'));
          }
        },
        fail: (error) => {
          console.error('微信登录失败:', error);
          reject(error);
        }
      });
    });
  },

  // 用户注册
  async registerUser(userInfo) {
    try {
      // 获取微信登录信息
      const wxLoginInfo = await this.wxLogin();
      
      // 检查用户是否已存在
      let user = await UserService.findUserByOpenid(wxLoginInfo.openid);
      
      if (!user) {
        // 创建新用户
        user = await UserService.createUser(userInfo, wxLoginInfo.openid);
        console.log('新用户注册成功:', user.get('username'));
      } else {
        // 用户已存在，直接登录
        await AV.User.logIn(`wx_${wxLoginInfo.openid}`, wxLoginInfo.openid);
        console.log('用户登录成功:', user.get('username'));
      }
      
      // 更新全局用户信息
      this.globalData.currentUser = user;
      
      // 检查用户资料
      await this.checkUserProfile(user);
      
      return user;
    } catch (error) {
      console.error('用户注册失败:', error);
      throw error;
    }
  },

  // 用户登出
  async logout() {
    try {
      await AV.User.logOut();
      
      // 清空全局数据
      this.globalData.currentUser = null;
      this.globalData.userProfile = null;
      this.globalData.needCompleteProfile = false;
      
      console.log('用户登出成功');
    } catch (error) {
      console.error('用户登出失败:', error);
      throw error;
    }
  },

  // 获取用户信息
  getUserInfo() {
    return this.globalData.currentUser;
  },

  // 获取用户资料
  getUserProfile() {
    return this.globalData.userProfile;
  },

  // 更新用户资料
  updateUserProfile(profile) {
    this.globalData.userProfile = profile;
    this.globalData.needCompleteProfile = !profile;
  },

  // 全局数据
  globalData: {
    currentUser: null,        // 当前登录用户
    userProfile: null,        // 用户资料
    needCompleteProfile: false, // 是否需要完善资料
    appVersion: '1.0.0',      // 应用版本
    apiBaseUrl: '',           // API基础地址
    systemInfo: null          // 系统信息
  },

  // 获取系统信息
  getSystemInfo() {
    if (!this.globalData.systemInfo) {
      try {
        this.globalData.systemInfo = wx.getSystemInfoSync();
      } catch (error) {
        console.error('获取系统信息失败:', error);
      }
    }
    return this.globalData.systemInfo;
  },

  // 显示网络错误提示
  showNetworkError() {
    wx.showToast({
      title: '网络连接失败',
      icon: 'none',
      duration: 2000
    });
  },

  // 显示加载状态
  showLoading(title) {
    title = title || '加载中...';
    wx.showLoading({
      title: title,
      mask: true
    });
  },

  // 隐藏加载状态
  hideLoading() {
    wx.hideLoading();
  }
})
