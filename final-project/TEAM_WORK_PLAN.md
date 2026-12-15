# Clarity Studio - Team Work Plan

This plan divides the development of Clarity Studio between two team members to ensure parallel progress while maintaining design consistency and code quality.

## Responsibilities

### Developer A: Frontend & Reading Experience
- **Visual Foundation**: Design system, CSS variables, typography system (Manrope/Noto Sans Arabic).
- **Core Assets**: Illustration system (SVG library).
- **Page Implementation**: Landing Page, Login, Signup, Guest experience.
- **Reading Studio**: Layout logic (3-panel), PDF.js integration, responsive structure.
- **Interactions**: Visual customization, Focus tools, Text-to-Speech integration.
- **Responsive**: Mobile-first design, LTR/RTL support.

### Developer B: Backend & Intelligent Features
- **Infrastructure**: Express server, MongoDB models, API structure.
- **Security**: Auth flow (JWT/bcrypt), Input validation, Helmet, CORS, SSRF protection.
- **Document Services**: PDF extraction (pdf-parse), URL scraping, temporary file management.
- **AI Integration**: Gemini API services (summarize, simplify, chat, translate), rate limiting for AI endpoints.
- **Data Persistence**: User Preferences persistence API, Document metadata storage.

## Shared Responsibilities
- Testing (Unit & Integration).
- Bug triaging.
- Code Review.
- Final presentation of features.

## Conventions
- **State Management**: Use React Context API for shared global state.
- **Branch Strategy**: Use `feat/frontend-x` or `feat/backend-x` naming conventions.
- **Communication**: Document all API contract changes in `API_CONTRACT.md`.
- **Consistency**: All UI changes must respect the design system tokens defined in `client/src/styles/tokens.css`.
- **Accessibility**: All components must be tested for WCAG 2.2 AA compliance using `axe-core` before marking as finished.
