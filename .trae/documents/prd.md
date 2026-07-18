## 1. Product Overview
海龟汤是一种情境猜谜游戏，本网站提供海龟汤的浏览和管理功能。用户可以浏览汤面并猜测答案，管理员可以管理海龟汤内容。

## 2. Core Features

### 2.1 User Roles
| Role | Registration Method | Core Permissions |
|------|---------------------|------------------|
| Normal User | None | Browse turtle soups, view soup face and answer |
| Admin | Password protection | CRUD operations on turtle soups, reorder |

### 2.2 Feature Module
1. **User Home Page**: Turtle soup list with title, difficulty, type tags
2. **Soup Detail Page**: View soup face, reveal answer button
3. **Admin Dashboard**: Manage turtle soups (add, edit, delete, reorder)

### 2.3 Page Details
| Page Name | Module Name | Feature description |
|-----------|-------------|---------------------|
| User Home | Soup List | Display all soups with title, difficulty, type tags, cover image |
| User Home | Filter | Filter by difficulty and type |
| Soup Detail | Soup Face | Show the scenario description |
| Soup Detail | Reveal Answer | Button to toggle answer visibility |
| Admin Dashboard | Soup Management | Table with all soups, edit/delete actions |
| Admin Dashboard | Add/Edit Form | Form to add or edit soup details |
| Admin Dashboard | Reorder | Drag and drop to change display order |

## 3. Core Process
```mermaid
flowchart TD
    A[User visits Home] --> B[Browse soup list]
    B --> C[Click on soup card]
    C --> D[View soup face]
    D --> E{Want to see answer?}
    E -->|Yes| F[Click reveal button]
    F --> G[View answer]
    E -->|No| H[Continue guessing]
    
    I[Admin visits Dashboard] --> J[Enter password]
    J --> K{Password correct?}
    K -->|Yes| L[Manage soups]
    K -->|No| M[Show error]
    L --> N[Add/Edit/Delete/Reorder]
```

## 4. User Interface Design

### 4.1 Design Style
- **Primary Color**: Deep purple (#6B21A8) - mysterious, fits puzzle theme
- **Secondary Color**: Amber (#F59E0B) - accent for buttons and highlights
- **Background**: Dark gradient - creates immersive atmosphere
- **Button Style**: Rounded, with hover effects
- **Font**: Playful but readable sans-serif
- **Layout**: Card-based, with subtle shadows
- **Icons**: Lucide icons

### 4.2 Page Design Overview
| Page Name | Module Name | UI Elements |
|-----------|-------------|-------------|
| User Home | Hero | Dark gradient background, title, subtitle |
| User Home | Soup Cards | Card with image, title, difficulty badge, type tags |
| Soup Detail | Soup Face | Large text area, decorative elements |
| Soup Detail | Answer | Hidden by default, revealed on button click |
| Admin Dashboard | Table | Clean data table with action buttons |
| Admin Dashboard | Form | Modal form for add/edit |

### 4.3 Responsiveness
- Desktop-first layout
- Mobile: Cards stack vertically, filter moves to top
- Touch optimization for reveal button and navigation

## 5. Data Requirements
| Field | Type | Description |
|-------|------|-------------|
| id | Number | Unique identifier |
| title | String | Short title of the soup |
| soupFace | String | The scenario/question |
| answer | String | The answer/solution |
| difficulty | Enum | Easy, Medium, Hard |
| type | String | Type tag (e.g., horror, logic, humor) |
| coverImage | String | URL of cover image |
| order | Number | Display order |
| createdAt | Date | Creation timestamp |
