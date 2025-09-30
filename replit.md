# MindSpace - Mental Health Support Platform

## Overview

MindSpace is a comprehensive mental health support platform designed specifically for college students, with a focus on the Indian student population. The application provides AI-powered mental health assessments, mood tracking, resource discovery, and conversational support through an integrated chatbot. Built with a modern full-stack architecture, it combines React for the frontend with Express.js for the backend, utilizing Google's Gemini AI for intelligent mental health support and insights.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Tooling:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and caching

**UI Components:**
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with CSS variables for theming
- Custom design system with primary colors (purple/blue gradient) and semantic color tokens
- Responsive design supporting mobile and desktop viewports

**Key Features:**
- Assessment system for depression, anxiety, and stress screening (PHQ-9 based)
- Mood tracking with rating scales (1-10) for mood and energy levels
- Resource discovery with filtering and search capabilities
- Data visualization using Recharts for mood trends and insights
- Floating chatbot for real-time mental health support

### Backend Architecture

**Server Framework:**
- Express.js with TypeScript running in ESM mode
- Modular route structure separating concerns
- Error handling middleware for consistent error responses
- Request logging middleware for API monitoring

**Data Layer:**
- Drizzle ORM for type-safe database operations
- PostgreSQL as the primary database (configured via Neon serverless driver)
- In-memory storage fallback (MemStorage) for development/testing
- Schema-first approach with Zod validation for runtime type checking

**Database Schema:**
- `users` - User authentication and profiles
- `assessments` - Mental health assessment results with AI-generated recommendations
- `mood_entries` - Daily mood and energy tracking data
- `resources` - Mental health resources (counseling, support groups, crisis lines)
- `chat_sessions` - Conversational history with AI chatbot

**AI Integration Strategy:**
- Primary: Google Gemini AI (gemini-2.5-flash model) for mental health responses
- Fallback: OpenAI GPT-5 implementation available but not actively used
- Specialized prompts for Indian college student context
- Crisis detection with immediate resource provision (Indian helplines: AASRA, Vandrevala Foundation, iCall)
- Assessment analysis and personalized recommendations
- Mood pattern insights generation

### External Dependencies

**AI Services:**
- Google GenAI SDK (`@google/genai`) - Primary AI provider for chatbot and assessment analysis
- Configured via `GEMINI_API_KEY` environment variable
- OpenAI SDK included as backup (not actively used)

**Database:**
- Neon Serverless PostgreSQL (`@neondatabase/serverless`)
- Connection via `DATABASE_URL` environment variable
- Drizzle ORM (`drizzle-orm`) for queries and migrations
- Drizzle Kit for schema management and migrations

**UI Component Libraries:**
- Radix UI primitives (dialog, dropdown, accordion, etc.)
- React Hook Form with Zod resolvers for form validation
- date-fns for date manipulation
- Recharts for data visualization

**Development Tools:**
- Replit-specific plugins for development environment
- Vite plugins for error overlay and cartographer
- TSX for running TypeScript in development
- esbuild for production bundling

**Session Management:**
- connect-pg-simple for PostgreSQL-backed sessions (configured but implementation incomplete)

**Design System:**
- Custom color palette with CSS variables
- Neutral base color scheme
- Gradient backgrounds for primary branding
- Custom font stack: Inter (sans), Georgia (serif), Menlo (mono)