# 海龟汤网站 - 技术设计文档

## 1. 架构设计

### 1.1 整体架构

本项目采用前后端分离的架构模式：
- **前端**：React + TypeScript 单页应用
- **后端**：Node.js + Express RESTful API
- **数据存储**：JSON 文件（轻量级，便于部署和维护）

```
┌─────────────────┐     HTTP请求     ┌─────────────────┐     文件操作     ┌─────────────────┐
│    前端应用      │ ────────────────→ │    后端API      │ ────────────────→ │    JSON数据     │
│  (React SPA)    │ ←─────────────── │  (Express)      │ ←─────────────── │   (soups.json)  │
└─────────────────┘     HTTP响应      └─────────────────┘     文件操作     └─────────────────┘
```

### 1.2 技术栈

| 层级 | 技术 | 版本 | 说明 |
|------|------|------|------|
| 前端框架 | React | 18 | UI组件库 |
| 语言 | TypeScript | 5 | 类型安全 |
| 构建工具 | Vite | 6 | 快速构建 |
| 样式 | Tailwind CSS | 3 | 原子化CSS框架 |
| 路由 | React Router DOM | 6 | 前端路由管理 |
| 图标 | Lucide React | 0.3 | 图标组件 |
| 后端框架 | Express | 4 | Web服务器 |
| 数据存储 | JSON Files | - | 轻量级数据持久化 |

---

## 2. 目录结构

```
haiguitang/                              # 项目根目录
├── api/                                  # 后端代码
│   ├── data/                             # 数据文件
│   │   ├── soups.json                    # 海龟汤数据存储
│   │   └── config.json                   # 配置文件（管理员密码）
│   ├── routes/                           # API路由
│   │   ├── soups.ts                      # 海龟汤相关接口
│   │   └── admin.ts                      # 管理员接口
│   ├── services/                         # 业务逻辑层
│   │   └── soupService.ts                # 海龟汤服务（含去重算法）
│   ├── app.ts                            # Express应用配置
│   └── server.ts                         # 服务器入口文件
├── src/                                  # 前端代码
│   ├── hooks/                            # 自定义Hooks
│   │   └── useSoups.ts                   # 海龟汤数据管理Hook
│   ├── pages/                            # 页面组件
│   │   ├── Home.tsx                      # 用户首页
│   │   ├── SoupDetail.tsx                # 海龟汤详情页
│   │   ├── AdminLogin.tsx                # 管理员登录页
│   │   └── AdminDashboard.tsx            # 管理后台仪表盘
│   ├── App.tsx                           # 应用入口和路由配置
│   ├── main.tsx                          # React应用启动文件
│   └── index.css                         # 全局样式
├── shared/                               # 共享类型定义
│   └── types.ts                          # TypeScript类型定义
├── public/                               # 静态资源
├── index.html                            # HTML模板
├── package.json                          # 项目依赖和脚本
├── vite.config.ts                        # Vite配置
├── tsconfig.json                         # TypeScript配置
└── tailwind.config.js                    # Tailwind CSS配置
```

---

## 3. 前端设计

### 3.1 路由配置

| 路径 | 组件 | 说明 |
|------|------|------|
| / | Home | 用户首页，浏览海龟汤列表 |
| /soup/:id | SoupDetail | 海龟汤详情页 |
| /admin | AdminLogin | 管理员登录页 |
| /admin/dashboard | AdminDashboard | 管理后台 |

### 3.2 页面组件设计

#### 3.2.1 Home 首页

**功能**：展示海龟汤列表、搜索、筛选、分页

**状态管理**：
- `keyword`: string - 搜索关键字
- `selectedDifficulty`: Difficulty | 'all' - 选中的难度
- `selectedType`: string - 选中的类型
- `currentPage`: number - 当前页码
- `jumpPage`: string - 跳转页码输入
- `allTypes`: string[] - 所有类型列表（独立获取）

**核心逻辑**：
- 组件挂载时获取所有类型列表
- 状态变化时自动触发搜索
- 分页跳转时保持筛选条件

**文件位置**：`src/pages/Home.tsx`

#### 3.2.2 SoupDetail 详情页

**功能**：展示单个海龟汤的详细内容

**状态管理**：
- `showAnswer`: boolean - 是否显示汤底

**核心逻辑**：
- 根据URL参数获取海龟汤ID
- 调用API获取详情数据
- 点击按钮切换汤底显示状态

**文件位置**：`src/pages/SoupDetail.tsx`

#### 3.2.3 AdminDashboard 管理后台

**功能**：CRUD操作、排序、批量导入、分页

**状态管理**：
- `soups`: Soup[] - 海龟汤列表
- `selectedIds`: number[] - 选中的ID（批量删除）
- `showAddModal`: boolean - 添加弹窗状态
- `showEditModal`: boolean - 编辑弹窗状态
- `showImportModal`: boolean - 导入弹窗状态
- `showResultModal`: boolean - 导入结果弹窗状态
- `editingSoup`: Soup | null - 正在编辑的海龟汤
- `importResult`: ImportResult | null - 导入结果

**核心逻辑**：
- 登录验证（检查localStorage中的token）
- 拖拽排序后保存到服务器
- 批量导入时解析文本格式并调用API

**文件位置**：`src/pages/AdminDashboard.tsx`

### 3.3 自定义 Hooks

#### 3.3.1 useSearchSoups

**功能**：封装搜索和分页逻辑

**返回值**：
- `result`: PaginationResult - 分页结果
- `loading`: boolean - 加载状态
- `error`: string | null - 错误信息
- `search`: function - 搜索函数

**搜索参数**：
- `keyword`: 搜索关键字
- `difficulty`: 难度筛选
- `type`: 类型筛选
- `page`: 页码
- `pageSize`: 每页条数

**文件位置**：`src/hooks/useSoups.ts`

### 3.4 工具函数

| 函数名 | 功能 | 参数 | 返回值 |
|--------|------|------|--------|
| getDifficultyLabel | 获取难度中文标签 | difficulty: Difficulty | string |
| getDifficultyColor | 获取难度对应的颜色类名 | difficulty: Difficulty | string |
| getDefaultGradient | 获取类型对应的渐变背景 | type: string | string |

---

## 4. 后端设计

### 4.1 API接口设计

#### 4.1.1 海龟汤接口

| 方法 | 路径 | 功能 | 参数 |
|------|------|------|------|
| GET | /api/soups | 获取海龟汤列表 | keyword, difficulty, type, page, pageSize |
| GET | /api/soups/:id | 获取单个海龟汤 | id（路径参数） |
| POST | /api/soups | 创建海龟汤 | { title, difficulty, type, soupFace, answer, coverImage } |
| PUT | /api/soups/:id | 更新海龟汤 | id（路径参数），{ title, difficulty, type, soupFace, answer, coverImage } |
| DELETE | /api/soups/:id | 删除海龟汤 | id（路径参数） |
| POST | /api/soups/reorder | 调整顺序 | { ids: number[] } |
| POST | /api/soups/import | 批量导入 | [{ title, difficulty, type, soupFace, answer, coverImage }] |

#### 4.1.2 管理员接口

| 方法 | 路径 | 功能 | 参数 |
|------|------|------|------|
| POST | /api/admin/login | 管理员登录 | { password } |
| POST | /api/admin/change-password | 修改密码 | { currentPassword, newPassword } |

### 4.2 服务层设计

#### 4.2.1 soupService

**功能**：海龟汤业务逻辑处理

**核心方法**：

| 方法名 | 功能 | 参数 | 返回值 |
|--------|------|------|--------|
| getAllSoups | 获取所有海龟汤 | - | Soup[] |
| getSoupById | 根据ID获取海龟汤 | id: number | Soup \| undefined |
| createSoup | 创建海龟汤 | soupData: Omit\<Soup, 'id' | 'order' | 'createdAt'\> | Soup |
| updateSoup | 更新海龟汤 | id: number, soupData: Partial\<Soup\> | Soup |
| deleteSoup | 删除海龟汤 | id: number | boolean |
| reorderSoups | 调整顺序 | ids: number[] | Soup[] |
| importSoups | 批量导入 | soupsData: ImportSoup[] | ImportResult |
| searchSoups | 搜索海龟汤 | params: SearchParams, page: number, pageSize: number | PaginationResult |
| isDuplicate | 检测重复 | soup: ImportSoup, existingSoups: Soup[] | boolean |
| calculateSimilarity | 计算相似度 | text1: string, text2: string | number |

**去重算法**：
- 使用 Levenshtein 距离算法计算文本相似度
- 当标题和汤面内容的相似度超过阈值（80%）时判定为重复
- 导入时自动跳过重复条目

**文件位置**：`api/services/soupService.ts`

### 4.3 数据存储

#### 4.3.1 soups.json

存储海龟汤数据，结构如下：

```json
[
  {
    "id": 1,
    "title": "示例海龟汤",
    "difficulty": "medium",
    "type": "推理",
    "soupFace": "汤面内容...",
    "answer": "汤底答案...",
    "coverImage": "",
    "order": 1,
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### 4.3.2 config.json

存储管理员配置，结构如下：

```json
{
  "adminPassword": "hashed_password"
}
```

---

## 5. 类型定义

### 5.1 Soup 类型

```typescript
export interface Soup {
  id: number;
  title: string;
  difficulty: Difficulty;
  type: string;
  soupFace: string;
  answer: string;
  coverImage?: string;
  order: number;
  createdAt: string;
}

export type Difficulty = 'easy' | 'medium' | 'hard';
```

### 5.2 SearchParams 类型

```typescript
export interface SearchParams {
  keyword?: string;
  difficulty?: string;
  type?: string;
}
```

### 5.3 PaginationResult 类型

```typescript
export interface PaginationResult {
  data: Soup[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

### 5.4 ImportResult 类型

```typescript
export interface ImportResult {
  message: string;
  success: number;
  failed: number;
  skipped: number;
  details: {
    success: string[];
    failed: { title: string; reason: string }[];
    skipped: { title: string; reason: string }[];
  };
}
```

**文件位置**：`shared/types.ts`

---

## 6. 配置与部署

### 6.1 Vite配置

- 开发服务器端口：5173
- 代理配置：将 `/api` 请求转发到 `http://localhost:3001`

### 6.2 Express配置

- 服务器端口：3001
- CORS配置：允许所有来源（开发环境）
- JSON解析：支持JSON请求体

### 6.3 开发环境启动

```bash
npm run dev    # 同时启动前后端
npm run client:dev    # 只启动前端
npm run server:dev    # 只启动后端
```

### 6.4 生产构建

```bash
npm run build    # 构建前端静态文件
```

---

## 7. 安全设计

### 7.1 管理员认证

- 使用简单的token认证机制
- 登录成功后生成token并存储在localStorage
- 管理后台页面检查token存在性
- 密码存储使用加密方式

### 7.2 输入验证

- 所有用户输入进行长度和格式验证
- 防止SQL注入和XSS攻击
- 文件操作使用安全的路径处理

### 7.3 CORS策略

- 开发环境允许所有来源
- 生产环境限制特定域名

---

## 8. 性能优化

### 8.1 前端优化

- 使用React Hooks减少不必要的渲染
- 使用useMemo缓存计算结果
- 分页加载减少单次请求数据量
- 图片懒加载（若有封面图）

### 8.2 后端优化

- JSON文件读取使用异步操作
- 搜索时使用内存过滤，避免重复IO
- 批量操作时合并文件写入

---

## 9. 错误处理

### 9.1 前端错误处理

- API请求失败时显示错误信息
- 加载状态显示加载动画
- 空结果时显示友好提示

### 9.2 后端错误处理

- Express错误中间件捕获异常
- 统一错误响应格式
- 日志记录错误信息

---

## 10. 扩展规划

### 10.1 中期扩展

- 用户注册和登录系统
- 用户收藏和评论功能
- 海龟汤分类和标签系统
- 数据统计和分析

### 10.2 长期扩展

- 数据库迁移（MySQL/MongoDB）
- 用户权限管理
- 内容审核系统
- 移动端App开发
