# 心味斋小程序 - LeanCloud数据库结构说明

## 概述
本文档详细说明了心味斋小程序的LeanCloud数据库结构，包括所有数据表的字段定义和关系。

## 现有数据表

### 1. _User (系统用户表)
**用途**: 存储用户基础认证信息
```javascript
{
  username: String,        // 用户名 (wx_openid格式)
  nickName: String,        // 微信昵称
  openid: String,          // 微信openid
  avatarUrl: String,       // 头像URL
  gender: Number,          // 性别 (0:未知, 1:男, 2:女)
  city: String,           // 城市
  province: String,       // 省份
  country: String,        // 国家
  emailVerified: Boolean, // 邮箱验证状态
  mobilePhoneVerified: Boolean // 手机验证状态
}
```

### 2. UserProfile (用户详细资料)
**用途**: 存储用户详细信息和健康数据
```javascript
{
  user: Pointer<_User>,    // 关联用户
  nickname: String,        // 用户昵称
  age: Number,            // 年龄
  gender: String,         // 性别 ("男"/"女")
  height: Number,         // 身高(cm)
  weight: Number,         // 体重(kg)
  bmi: Number,           // BMI指数
  healthcondition: String // 健康状况描述
}
```

### 3. ForumPost (论坛帖子)
**用途**: 存储论坛帖子信息
```javascript
{
  title: String,           // 帖子标题 ✅ 新增
  content: String,         // 帖子内容
  author: Pointer<UserProfile>, // 作者
  category: String,        // 分类 ("美食", "健康", 等)
  images: Array<String>,   // 图片URL数组
  topics: Array<String>,   // 话题标签 ✅ 新增
  mentions: Array<String>, // @用户 ✅ 新增  
  location: String,        // 位置信息 ✅ 新增
  likeCount: Number,       // 点赞数
  commentCount: Number,    // 评论数
  viewCount: Number        // 浏览数 ✅ 新增
}
```

### 4. MealRecord (饮食记录)
**用途**: 存储用户饮食打卡记录
```javascript
{
  user: Pointer<_User>,           // 用户 ✅ 新增
  userProfile: Pointer<UserProfile>, // 用户资料 ✅ 新增
  image: File,                    // 饮食图片
  mealType: String,               // 餐型 ("breakfast", "lunch", "dinner", "snack") ✅ 新增
  foodItems: Array<String>,       // 食物清单 ✅ 新增
  mood: String,                   // 心情 ("happy", "sad", "neutral") ✅ 新增
  healthScore: Number,            // 健康评分 (0-100) ✅ 新增
  calories: Number,               // 卡路里 ✅ 新增
  notes: String                   // 备注 ✅ 新增
}
```

### 5. EmotionRecord (情绪记录)
**用途**: 存储用户情绪数据
```javascript
{
  user: Pointer<_User>,           // 用户 ✅ 新增
  userProfile: Pointer<UserProfile>, // 用户资料 ✅ 新增
  emotion: String,                // 情绪类型
  intensity: Number,              // 强度 (1-10) ✅ 新增
  triggers: Array<String>,        // 触发因素 ✅ 新增
  notes: String,                  // 备注 ✅ 新增
  relatedMeal: Pointer<MealRecord> // 关联饮食记录 ✅ 新增
}
```

### 6. WeeklyChallenge (周挑战)
**用途**: 存储周挑战活动信息
```javascript
{
  title: String,                  // 挑战标题 ✅ 新增
  description: String,            // 挑战描述 ✅ 新增
  type: String,                   // 挑战类型 ("meal_tracking", "exercise", "mood") ✅ 新增
  targetDays: Number,             // 目标天数 ✅ 新增
  startDate: Date,                // 开始日期 ✅ 新增
  endDate: Date,                  // 结束日期 ✅ 新增
  participants: Array<Pointer<_User>>, // 参与者 ✅ 新增
  rewards: Array<String>          // 奖励 ✅ 新增
}
```

## 需要创建的数据表

### 7. PostComment (帖子评论) ✅ 待创建
**用途**: 存储帖子评论
```javascript
{
  content: String,            // 评论内容
  author: Pointer<UserProfile>, // 评论作者
  post: Pointer<ForumPost>,   // 关联帖子
  likeCount: Number,          // 点赞数
  replyTo: Pointer<PostComment> // 回复评论(可选)
}
```

### 8. PostLike (帖子点赞) ✅ 待创建
**用途**: 存储点赞记录
```javascript
{
  user: Pointer<_User>,       // 点赞用户
  post: Pointer<ForumPost>,   // 关联帖子
  type: String                // 类型 ("like", "dislike")
}
```

### 9. PostFavorite (帖子收藏) ✅ 待创建
**用途**: 存储收藏记录
```javascript
{
  user: Pointer<_User>,       // 收藏用户
  post: Pointer<ForumPost>    // 关联帖子
}
```

### 10. Message (系统消息) ✅ 待创建
**用途**: 存储系统通知消息
```javascript
{
  recipient: Pointer<_User>,      // 接收者
  type: String,                   // 消息类型 ("comment", "like", "follow", "system")
  title: String,                  // 消息标题
  content: String,                // 消息内容
  isRead: Boolean,                // 是否已读
  relatedPost: Pointer<ForumPost>, // 相关帖子(可选)
  relatedUser: Pointer<_User>     // 相关用户(可选)
}
```

### 11. HealthCheckin (健康打卡) ✅ 待创建
**用途**: 存储每日健康打卡记录
```javascript
{
  user: Pointer<_User>,           // 用户
  userProfile: Pointer<UserProfile>, // 用户资料
  date: String,                   // 日期 (YYYY-MM-DD格式)
  mealCount: Number,              // 当天记录的餐数
  emotionCount: Number,           // 当天记录的情绪数
  totalScore: Number,             // 当天总分
  isCompleted: Boolean,           // 是否完成当日目标
  challenge: Pointer<WeeklyChallenge> // 关联挑战(可选)
}
```

## 数据表关系图

```
_User (用户基础信息)
├── UserProfile (1:1) - 用户详细资料
├── MealRecord (1:N) - 饮食记录
├── EmotionRecord (1:N) - 情绪记录
├── HealthCheckin (1:N) - 健康打卡
├── PostLike (1:N) - 点赞记录
├── PostFavorite (1:N) - 收藏记录
└── Message (1:N) - 系统消息

UserProfile (用户详细资料)
├── ForumPost (1:N) - 发布的帖子
└── PostComment (1:N) - 发表的评论

ForumPost (论坛帖子)
├── PostComment (1:N) - 帖子评论
├── PostLike (1:N) - 点赞记录
└── PostFavorite (1:N) - 收藏记录

WeeklyChallenge (周挑战)
└── HealthCheckin (1:N) - 打卡记录
```

## 创建数据表的方法

1. **自动创建**: 当小程序首次尝试保存数据到不存在的表时，LeanCloud会自动创建表
2. **手动创建**: 使用脚本 `scripts/createMissingClasses.js` 批量创建所有表
3. **控制台创建**: 在LeanCloud控制台手动创建表和字段

## 权限设置建议

- **_User**: 用户只能读写自己的数据
- **UserProfile**: 用户只能修改自己的资料，可以读取他人的公开资料
- **ForumPost**: 作者可以修改删除，其他用户只读
- **PostComment**: 评论作者可以修改删除，其他用户只读
- **系统消息**: 只有接收者可以读，系统可以写

## 索引建议

为了提高查询性能，建议为以下字段创建索引：
- `ForumPost.author`
- `PostComment.post`
- `PostLike.user` + `PostLike.post` (复合索引)
- `PostFavorite.user` + `PostFavorite.post` (复合索引)
- `HealthCheckin.user` + `HealthCheckin.date` (复合索引)

## 注意事项

1. 所有新增字段都标记了 ✅，表示这些字段是为了完善功能而添加的
2. 数据表会在首次使用时自动创建，无需手动预创建
3. 建议在生产环境中设置适当的ACL权限控制
4. 定期备份重要数据
5. 监控数据库的存储使用情况和API调用次数

## 更新记录

### 2025-08-29 - 删除私聊功能
- ❌ **删除**: `PrivateConversation` - 私聊会话表
- ❌ **删除**: `PrivateMessage` - 私聊消息表  
- ❌ **删除**: `Friendship` - 用户关注关系表
- ✅ **增强**: `PostFavorite` - 完善收藏功能
- ✅ **增强**: 消息页面跳转到帖子详情
- ✅ **修复**: 排行榜合并相同昵称用户的打卡次数

### 功能变更说明
1. **删除私聊功能**: 微信小程序内不需要私聊功能，删除相关数据表和页面
2. **删除关注功能**: 没有私聊功能的情况下，关注功能意义不大
3. **完善收藏功能**: 
   - 收藏/取消收藏帖子
   - 查看我的收藏列表
   - 收藏状态实时更新
4. **优化消息功能**:
   - 评论和点赞消息可直接跳转到原帖详情
   - 删除私聊消息标签
5. **修复排行榜**:
   - 合并相同昵称用户的打卡次数
   - 避免重复昵称导致的排行榜混乱
