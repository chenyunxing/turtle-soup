# 海龟汤网站

一个基于 React + TypeScript + Express 构建的海龟汤互动网站，支持用户浏览、搜索海龟汤，以及管理员后台管理功能。

## 功能特性

### 用户功能
- 浏览海龟汤列表，查看标题、难度、类型标签
- 按难度（简单/中等/困难）和类型筛选
- 通过标题或题目内容搜索海龟汤
- 分页浏览（每页12条），支持跳转到指定页码
- 查看汤面，点击按钮展开/隐藏汤底
- 默认图片样式（根据类型显示不同渐变背景）
- 响应式设计，支持移动端浏览

### 管理后台
- 管理员登录（密码认证）
- 添加、编辑、删除海龟汤
- 调整海龟汤显示顺序（拖拽排序）
- 批量导入海龟汤（文本格式），支持去重检测
- 批量删除海龟汤
- 修改管理员密码
- 预览海龟汤详情页面
- 导入结果弹窗展示（成功/失败统计）
- 分页浏览管理列表，支持跳转到指定页码

## 技术栈

- **前端**: React 18 + TypeScript + Vite 6 + Tailwind CSS 3
- **后端**: Node.js + Express
- **路由**: React Router DOM
- **图标**: Lucide React
- **数据存储**: JSON 文件
- **去重算法**: Levenshtein 距离算法

## 安装与启动

### 环境要求
- Node.js >= 18
- npm >= 9

### 安装依赖
```bash
npm install
```

### 开发环境启动
```bash
npm run dev
```

启动后：
- 前端页面：http://localhost:5173/
- 后端API：http://localhost:3001

### Windows PowerShell 执行策略问题

如果在 Windows PowerShell 中执行 `npm run dev` 时报错：
```
npm : 无法加载文件 ...\npm.ps1，因为在此系统上禁止运行脚本
```

可以使用以下方法之一解决：

**方法1：使用 cmd 执行**
```bash
cmd /c "npm run dev"
```

**方法2：临时调整执行策略（当前会话有效）**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process -Force
npm run dev
```

### 单独启动

**只启动前端**：
```bash
npm run client:dev
```

**只启动后端**：
```bash
npm run server:dev
```

### 构建生产版本
```bash
npm run build
```

## 使用说明

### 默认管理员密码
- 初始密码：`admin123`
- 登录地址：http://localhost:5173/admin

### 筛选功能
- **难度筛选**：点击"简单"、"中等"、"困难"按钮筛选对应难度的海龟汤
- **类型筛选**：点击类型标签筛选对应类型的海龟汤
- **搜索功能**：输入关键字后点击搜索按钮或按回车键进行搜索

### 分页功能
- 点击页码跳转到对应页面
- 使用"跳转至"输入框输入页码后点击跳转按钮
- 支持首页、上一页、下一页、末页导航

### 批量导入格式

在管理后台点击"批量导入"，每条海龟汤用 `===` 分隔：

```
===
标题: 示例标题
难度: 中等
类型: 推理
汤面: 这里是汤面内容...

汤底: 这里是汤底答案...
===
标题: 第二个海龟汤
难度: 困难
类型: 恐怖
汤面: ...

汤底: ...
===
```

支持的关键字（中英文均可）：
- 标题 / title
- 难度 / difficulty（简单/easy、中等/medium、困难/hard）
- 类型 / type
- 汤面 / soupFace / 谜面
- 汤底 / answer / 谜底

### 去重检测

系统会自动检测重复条目，当导入的海龟汤内容与已存在的条目相似度超过阈值时，该条目将被跳过并标记为重复。

## 项目结构

```
haiguitang/
├── api/                    # 后端代码
│   ├── data/               # 数据文件
│   │   ├── soups.json      # 海龟汤数据
│   │   └── config.json     # 配置文件（管理员密码）
│   ├── routes/             # API 路由
│   │   ├── soups.ts        # 海龟汤相关接口
│   │   └── admin.ts        # 管理员接口
│   ├── services/           # 业务逻辑
│   │   └── soupService.ts  # 海龟汤服务（含去重逻辑）
│   ├── app.ts              # Express 应用配置
│   └── server.ts           # 服务器入口
├── src/                    # 前端代码
│   ├── hooks/              # 自定义 Hooks
│   │   └── useSoups.ts     # 海龟汤相关 Hooks
│   ├── pages/              # 页面组件
│   │   ├── Home.tsx        # 用户首页（搜索、筛选、分页）
│   │   ├── SoupDetail.tsx  # 汤详情页（汤面/汤底展示）
│   │   ├── AdminLogin.tsx  # 管理员登录页
│   │   └── AdminDashboard.tsx  # 管理仪表盘（CRUD、排序、导入）
│   └── App.tsx             # 路由配置
├── shared/                 # 共享类型定义
│   └── types.ts            # TypeScript 类型
├── prd.md                  # 产品需求文档
├── tech_doc.md             # 技术设计文档
└── package.json            # 项目依赖
```

## API 接口

### 海龟汤接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/soups | 获取海龟汤列表（支持搜索和分页） |
| GET | /api/soups/:id | 获取单个海龟汤 |
| POST | /api/soups | 创建海龟汤 |
| PUT | /api/soups/:id | 更新海龟汤 |
| DELETE | /api/soups/:id | 删除海龟汤 |
| POST | /api/soups/reorder | 调整顺序 |
| POST | /api/soups/import | 批量导入 |

### 管理员接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/admin/login | 管理员登录 |
| POST | /api/admin/change-password | 修改密码 |

## 搜索参数

GET `/api/soups` 支持的查询参数：
- `keyword`: 搜索关键字（匹配标题、汤面、汤底）
- `difficulty`: 难度筛选（easy/medium/hard）
- `type`: 类型筛选
- `page`: 页码（默认1）
- `pageSize`: 每页条数（默认12）

## 类型渐变背景

根据海龟汤类型显示不同的渐变背景：
- 恐怖：红色渐变
- 悬疑：蓝色渐变
- 推理：靛蓝渐变
- 温情：粉色渐变
- 搞笑：黄色渐变
- 脑洞：青色渐变

## 开发说明

### 代码规范
- 使用 TypeScript 进行类型检查
- 遵循 React Hooks 最佳实践
- 使用 Tailwind CSS 进行样式开发
- 保持代码简洁、可维护

### 状态管理
- 用户界面使用 React useState/useEffect 进行状态管理
- 搜索和筛选通过自定义 Hook 统一管理
- 分页状态与筛选条件分离

### 数据持久化
- 使用 JSON 文件存储数据
- 支持数据的增删改查操作
- 去重检测确保数据完整性

## 许可证

MIT License
