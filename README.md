# 微信小程序论坛系统

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-WeChat%20Mini%20Program-green.svg)](https://developers.weixin.qq.com/miniprogram/dev/)
[![Backend](https://img.shields.io/badge/backend-LeanCloud-orange.svg)](https://leancloud.cn/)

一个功能完整的微信小程序论坛系统，基于LeanCloud后端服务，支持发帖、评论、点赞、收藏、私信等核心功能。

## ✨ 核心功能

### 🏠 论坛主页
- **帖子展示**：朋友圈风格的帖子列表
- **智能排序**：支持最新/最热帖子切换
- **轮播横幅**：精美的顶部轮播图展示
- **实时排行榜**：基于用户饮食打卡数据的排行
- **回到顶部**：长列表友好的快速返回功能

### ✍️ 发帖系统
- **富文本编辑**：支持标题和正文内容
- **图片上传**：最多9张图片，支持拍照和相册选择
- **话题标签**：支持#话题标签功能
- **@用户功能**：可以@其他用户进行互动
- **位置信息**：可选的地理位置标记

### 💬 互动功能
- **点赞系统**：实时点赞/取消点赞，数据同步
- **评论功能**：支持多级评论和回复
- **收藏管理**：个人收藏夹功能
- **状态缓存**：优化用户体验的状态记忆

### 📱 用户系统
- **微信授权登录**：一键微信登录注册
- **个人主页**：用户资料展示和编辑
- **关注系统**：用户之间的关注关系
- **个人中心**：统一的用户管理入口

### 💌 消息中心
- **私信功能**：用户间一对一聊天
- **系统通知**：重要消息推送
- **消息管理**：已读/未读状态管理
- **实时更新**：消息实时推送和显示

## 🚀 快速开始

### 环境要求
- 微信开发者工具 v1.05.0 或更高版本
- 小程序基础库 v2.0.0 或更高版本
- LeanCloud 应用（用于后端数据存储）

### 安装步骤

1. **克隆项目**
   ```bash
   git clone https://github.com/Parcheal/miniprogram_forum.git
   cd miniprogram_forum
   ```

2. **微信开发者工具打开**
   - 启动微信开发者工具
   - 选择"导入项目"
   - 选择项目目录：`miniprogram_forum`
   - 输入AppID（测试时可使用测试号）

3. **配置LeanCloud**
   
   编辑 `app.js` 文件，配置您的LeanCloud应用信息：
   ```javascript
   AV.init({
     appId: '你的LeanCloud应用ID',
     appKey: '你的LeanCloud应用Key',
     serverURL: '你的LeanCloud服务器地址'
   });
   ```

4. **数据库初始化**
   
   运行数据库脚本（可选）：
   ```bash
   # 在scripts目录下有多个初始化脚本
   node scripts/createTables.js          # 创建基础表结构
   node scripts/setupLeanCloudChatSchema.js  # 设置聊天相关表
   ```

5. **编译运行**
   - 在微信开发者工具中点击"编译"
   - 检查控制台是否有错误信息
   - 在模拟器中测试各项功能

## 📁 项目结构

```
miniprogram_forum/
├── app.js                    # 小程序入口文件
├── app.json                  # 小程序全局配置
├── app.wxss                  # 全局样式文件
├── project.config.json       # 项目配置文件
├── package.json              # 项目依赖配置
│
├── pages/                    # 页面目录
│   ├── forum/               # 论坛主页
│   │   ├── forum.js         # 页面逻辑
│   │   ├── forum.wxml       # 页面结构
│   │   ├── forum.wxss       # 页面样式
│   │   └── forum.json       # 页面配置
│   │
│   ├── post/                # 发帖页面
│   ├── post-detail/         # 帖子详情页
│   ├── message/             # 消息中心
│   ├── profile/             # 个人主页
│   ├── my-favorites/        # 我的收藏
│   ├── auth-login/          # 登录页面
│   ├── auth-register/       # 注册页面
│   └── home/                # 首页
│
├── utils/                   # 工具函数
│   ├── api.js              # API封装
│   ├── leancloud.js        # LeanCloud工具
│   ├── messageService.js   # 消息服务
│   ├── config.js           # 配置文件
│   └── util.js             # 通用工具
│
├── libs/                   # 第三方库
│   ├── av-core-min.js      # LeanCloud SDK
│   └── leancloud-adapters-weapp.js
│
├── scripts/                # 数据库脚本
│   ├── createTables.js     # 创建数据表
│   ├── exportLeanCloudSchema.js
│   └── ...                 # 其他管理脚本
│
├── images/                 # 图片资源
│   └── default-avatar.svg  # 默认头像
│
└── docs/                   # 文档目录
    ├── DATABASE_STRUCTURE.md      # 数据库结构
    ├── FORUM_SYSTEM_ENHANCEMENT.md # 系统增强说明
    ├── POST_FEATURE_GUIDE.md      # 发帖功能指南
    └── MESSAGE_PAGE_IMPLEMENTATION.md # 消息页面实现
```

## 🛠️ 技术架构

### 前端技术栈
- **微信小程序原生开发**：使用官方框架和组件
- **现代化UI设计**：响应式布局，支持深色模式
- **状态管理**：全局数据管理和本地缓存
- **图片处理**：支持压缩上传和预览功能

### 后端服务
- **LeanCloud BaaS**：无服务器后端解决方案
- **实时数据库**：支持实时数据同步
- **文件存储**：图片和附件云存储
- **用户管理**：完整的用户认证和权限系统

### 数据模型
- **用户系统**：`_User`, `UserProfile`
- **论坛模块**：`ForumPost`, `PostLike`, `PostFavorite`, `Comment`
- **消息系统**：`PrivateMessage`, `Conversation`
- **其他**：`MealRecord`（排行榜数据源）

## ⚙️ 配置说明

### LeanCloud配置
1. 注册[LeanCloud](https://leancloud.cn/)账号
2. 创建新应用，获取`appId`、`appKey`和`serverURL`
3. 在开发版中配置服务器域名白名单

### 微信小程序配置
1. 注册微信小程序，获取AppID
2. 配置服务器域名：
   - `request域名`：你的LeanCloud API域名
   - `uploadFile域名`：你的LeanCloud文件域名
   - `downloadFile域名`：你的LeanCloud文件域名

### 项目配置
编辑 `project.config.json` 中的`appid`字段：
```json
{
  "appid": "你的微信小程序AppID"
}
```

## 📱 功能使用指南

### 发布帖子
1. 在论坛主页点击"+"按钮
2. 输入标题和内容
3. 添加图片（可选）
4. 添加话题标签（可选）
5. @其他用户（可选）
6. 发布成功后自动返回主页

### 互动功能
- **点赞**：点击爱心图标进行点赞/取消
- **评论**：点击评论图标进入详情页评论
- **收藏**：点击星星图标收藏/取消收藏
- **查看详情**：点击帖子内容查看完整详情

### 私信功能
1. 进入用户个人主页
2. 点击"发送私信"按钮
3. 输入消息内容发送
4. 在消息中心查看所有对话

## 🔧 开发指南

### 本地开发
```bash
# 克隆项目
git clone https://github.com/Parcheal/miniprogram_forum.git

# 进入项目目录
cd miniprogram_forum

# 使用微信开发者工具打开项目
```

### 数据库管理
```bash
# 创建数据表
node scripts/createTables.js

# 导出数据库结构
node scripts/exportLeanCloudSchema.js

# 清理测试数据
node scripts/cleanupPrivateChatTables.js
```

### 调试建议
1. **开启调试模式**：在微信开发者工具中开启调试模式
2. **查看控制台**：关注网络请求和错误信息
3. **真机测试**：部分功能需要在真机上测试
4. **数据库监控**：在LeanCloud控制台监控数据变化

## 📄 API文档

### 主要接口
- `ForumPost`：帖子CRUD操作
- `PostLike`：点赞操作
- `PostFavorite`：收藏操作
- `Comment`：评论操作
- `PrivateMessage`：私信操作

详细的API文档请查看 `docs/` 目录下的相关文档。

## 🤝 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 📝 更新日志

### v1.0.0 (2024-08-30)
- ✨ 完整的论坛功能实现
- 🎨 现代化UI设计
- 🔒 用户认证和权限管理
- 💬 实时消息系统
- 📱 响应式布局优化

## 📞 支持与反馈

- **Issues**：[GitHub Issues](https://github.com/Parcheal/miniprogram_forum/issues)
- **文档**：查看 `docs/` 目录下的详细文档
- **示例**：项目包含完整的使用示例

## 📄 许可证

本项目采用 [MIT](LICENSE) 许可证 - 查看 LICENSE 文件了解详情。

## 🙏 致谢

- [微信小程序官方文档](https://developers.weixin.qq.com/miniprogram/dev/)
- [LeanCloud 开发文档](https://leancloud.cn/docs/)
- 所有为此项目做出贡献的开发者

---

**🎯 开始您的论坛之旅吧！** 如果您觉得这个项目有用，请给我们一个 ⭐ Star！