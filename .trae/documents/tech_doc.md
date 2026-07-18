## 1. Architecture Design
```mermaid
flowchart TD
    A[Browser] -->|HTTP| B[Frontend React]
    B -->|API Calls| C[Backend Express]
    C -->|File I/O| D[JSON Database]
```

## 2. Technology Description
- Frontend: React@18 + TypeScript + TailwindCSS@3 + Vite
- Backend: Express@4 + TypeScript
- Database: JSON file storage (simple, no external dependencies)
- Initialization Tool: vite-init
- Icons: lucide-react

## 3. Route Definitions
| Route | Purpose |
|-------|---------|
| / | User home page with soup list |
| /soup/:id | Soup detail page |
| /admin | Admin login page |
| /admin/dashboard | Admin dashboard for managing soups |

## 4. API Definitions

### 4.1 Get All Soups
**GET** `/api/soups`
- Response: Array of soup objects
```typescript
{
  id: number;
  title: string;
  soupFace: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: string;
  coverImage: string;
  order: number;
  createdAt: string;
}[]
```

### 4.2 Get Single Soup
**GET** `/api/soups/:id`
- Response: Single soup object

### 4.3 Create Soup
**POST** `/api/soups`
- Body:
```typescript
{
  title: string;
  soupFace: string;
  answer: string;
  difficulty: 'easy' | 'medium' | 'hard';
  type: string;
  coverImage: string;
}
```

### 4.4 Update Soup
**PUT** `/api/soups/:id`
- Body: Partial soup object

### 4.5 Delete Soup
**DELETE** `/api/soups/:id`

### 4.6 Reorder Soups
**POST** `/api/soups/reorder`
- Body:
```typescript
{
  ids: number[];
}
```

### 4.7 Admin Login
**POST** `/api/admin/login`
- Body:
```typescript
{
  password: string;
}
```
- Response:
```typescript
{
  success: boolean;
  token: string;
}
```

## 5. Server Architecture Diagram
```mermaid
flowchart TD
    A[Express Server] --> B[Routes]
    B --> C[Controllers]
    C --> D[Services]
    D --> E[JSON File]
```

## 6. Data Model

### 6.1 Data Model Definition
```mermaid
erDiagram
    SOUP {
        number id PK
        string title
        string soupFace
        string answer
        string difficulty
        string type
        string coverImage
        number order
        string createdAt
    }
```

### 6.2 Data File Structure
```json
{
  "soups": [
    {
      "id": 1,
      "title": "The Last Train",
      "soupFace": "A man gets on a train...",
      "answer": "He was dead...",
      "difficulty": "medium",
      "type": "horror",
      "coverImage": "https://...",
      "order": 1,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

## 7. Project Structure
```
haiguitang/
├── src/                    # Frontend
│   ├── components/         # Reusable components
│   ├── pages/              # Page components
│   ├── hooks/              # Custom hooks
│   ├── utils/              # Utility functions
│   ├── types/              # TypeScript types
│   ├── App.tsx             # Main app component
│   └── main.tsx            # Entry point
├── api/                    # Backend
│   ├── routes/             # API routes
│   ├── controllers/        # Request handlers
│   ├── services/           # Business logic
│   ├── data/               # JSON database files
│   ├── types/              # Backend types
│   └── server.ts           # Express server
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 8. Security Considerations
- Admin password stored as environment variable
- JWT token for admin authentication
- CORS configuration to restrict API access
