# Overview

ClientConnect Pro is an enterprise-grade Customer Relationship Management (CRM) application built with a modern full-stack architecture. The system provides comprehensive client management, follow-up tracking, communication logging, and analytics for business executives. It features secure authentication through Replit's OAuth system and is designed for professional use with a focus on data integrity and user experience.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern component patterns
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management with caching and synchronization
- **UI Framework**: Shadcn/ui components built on Radix UI primitives for accessible, consistent design
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ESM modules for modern JavaScript features
- **API Design**: RESTful API with consistent error handling and request logging
- **Middleware**: Custom authentication middleware, JSON parsing, and CORS handling

## Authentication & Authorization
- **Provider**: Replit OAuth with OpenID Connect integration
- **Session Management**: Express sessions with PostgreSQL store using connect-pg-simple
- **Security**: HTTP-only cookies, secure session configuration, and route-level authentication guards
- **User Management**: Automatic user creation and profile management through OAuth claims

## Database Architecture
- **Database**: PostgreSQL with connection pooling via Neon serverless
- **ORM**: Drizzle ORM for type-safe database queries and schema management
- **Schema Design**: Relational model with foreign key constraints for data integrity
  - Users table for authentication and profile data
  - Companies table for organizational entities
  - Clients table with company relationships and user ownership
  - Followups table with client relationships and priority/status tracking
  - Communications table for interaction logging
  - Sessions table for authentication state persistence

## Data Models
- **User**: Profile information from OAuth provider with role-based access
- **Client**: Contact information with company association, deal tracking, and status management
- **Company**: Organizational entities with industry and contact details
- **Followup**: Task management with due dates, priorities, and completion tracking
- **Communication**: Interaction logging with type categorization and content storage

## Development & Build Architecture
- **Bundler**: Vite for fast development and optimized production builds
- **Development**: Hot module replacement with error overlay and development banners
- **Build Process**: Separate client and server builds with ESBuild for server bundling
- **Type Checking**: Strict TypeScript configuration with path aliases for clean imports

## External Dependencies

### Database & ORM
- **@neondatabase/serverless**: Serverless PostgreSQL connection with WebSocket support
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect
- **drizzle-kit**: Database migration and schema management tools

### Authentication
- **openid-client**: OpenID Connect client for Replit OAuth integration
- **passport**: Authentication middleware framework
- **express-session**: Session management with PostgreSQL persistence
- **connect-pg-simple**: PostgreSQL session store adapter

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Accessible UI component primitives
- **react-hook-form**: Form state management and validation
- **@hookform/resolvers**: Validation resolvers for React Hook Form
- **wouter**: Lightweight routing library
- **date-fns**: Date manipulation and formatting utilities

### UI & Styling
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for components
- **clsx**: Conditional CSS class composition
- **lucide-react**: Consistent icon library

### Validation & Utilities
- **zod**: TypeScript-first schema validation
- **drizzle-zod**: Integration between Drizzle and Zod for schema validation
- **nanoid**: URL-safe unique ID generation
- **memoizee**: Function memoization for performance optimization

### Development Tools
- **vite**: Build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **tsx**: TypeScript execution for development
- **esbuild**: Fast bundler for production server builds