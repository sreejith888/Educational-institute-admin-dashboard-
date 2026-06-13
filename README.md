# PrepRoute - Test Management Application

A full-featured test management app built with React + TypeScript.

## Features
- **Login** with JWT auth stored in localStorage
- **Dashboard** — view, search, edit, delete all tests
- **Create/Edit Test** — subject, topics, sub-topics, marking scheme, difficulty
- **Add Questions** — MCQ format with 4 options, correct answer, explanation
- **Preview & Publish** — full test overview with publish modal

## Tech Stack
- React 18 + TypeScript
- React Router v6
- Axios for API calls
- react-hot-toast for notifications

## Setup

```bash
npm install
npm start
```

## Test Credentials
- **User ID:** vedant-admin  
- **Password:** vedant123

## API Base URL
`https://admin-moderator-backend-staging.up.railway.app/api`

## Build for Production
```bash
npm run build
```

## Deploy Options
- **Vercel**: `npx vercel --prod`
- **Netlify**: drag `build/` folder to Netlify dashboard
- **Railway**: connect GitHub repo

## Project Structure
```
src/
  components/   — Sidebar, Header, Layout, MultiSelect, NumberInput
  pages/        — LoginPage, DashboardPage, TestFormPage, QuestionsPage, PreviewPage
  context/      — AuthContext (JWT management)
  services/     — api.ts (all API calls)
  types/        — TypeScript interfaces
```

## Technical Decisions
- **No external state library** — React Context + useState is sufficient for this app's scope
- **Axios interceptors** — auto-attach JWT, handle 401 globally  
- **Component-level validation** — simple, no heavy form library needed
- **CSS variables** — consistent theming, no Tailwind/styled-components overhead
- **react-hot-toast** — lightweight notification system
