# Miun - Local Business Discovery Platform

## Overview
Miun is a responsive web application that connects users to local businesses across various categories like food, leisure, health, hotels, and services. The platform features a modern, minimalist interface with a dark theme and focuses on delivering an intuitive user experience for discovering and favoriting local establishments.

**Recent Addition**: Ultra-secure simplified authentication system fully operational:
- Username + password only (8+ chars, 1 special char)  
- bcrypt hashing with 12 salt rounds for maximum security
- JWT tokens with 24h expiration and robust validation
- Protection against timing attacks, brute force, and injection
- Username sanitization and lowercase normalization
- Direct redirection to main platform after login/registration (no profile completion)
- Complete security audit passed with all vulnerabilities addressed

## User Preferences
Preferred communication style: Simple, everyday language.
Authentication: Simplified to username + password only (minimum 8 chars, 1 special character)
Unique usernames: Only rule is no duplicate usernames allowed

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight client-side routing)
- **State Management**: TanStack Query (React Query) for server state
- **UI Components**: shadcn/ui with Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Build Tool**: Vite with custom configuration

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Session Management**: Express sessions with PostgreSQL store
- **Development**: Hot module reloading via Vite middleware

### Design System
- **Theme**: Dark-first design with custom Miun branding
- **Colors**: Black (#000000) backgrounds, orange (#FF5E3A) and pink (#FD2062) accents
- **Typography**: System fonts (Inter, SF Pro, Manrope, Space Grotesk)
- **Components**: Consistent card-based layouts with rounded corners
- **Responsive**: Mobile-first with bottom navigation on mobile, top navbar on desktop

## Key Components

### Database Schema
- **Users**: JWT-based authentication with firstName, lastName, email, and encrypted passwords
- **Categories**: Business categorization with icons and slugs
- **Subcategories**: Detailed business subcategorization system
- **Businesses**: Core business entities with location, ratings, and metadata
- **Favorites**: User-business relationships for saved items
- **Reviews**: User feedback system with ratings and comments

### API Structure
RESTful endpoints organized by resource:
- `/api/auth/*` - JWT authentication (register, login, me)
- `/api/categories` - Category management with subcategories
- `/api/businesses` - Business CRUD with search and filtering
- `/api/favorites` - User favorite management
- `/api/reviews` - Review system

### Frontend Pages
- **Landing**: Homepage for non-authenticated users with premium design
- **Login (/auth)**: User authentication with email/password
- **Register (/register)**: User registration with validation
- **Home**: Featured businesses, categories, and search interface
- **Search**: Advanced filtering and results display
- **Business Details**: Comprehensive business information and reviews
- **Favorites**: User's saved businesses
- **Profile**: User account management
- **Business Signup**: Business registration and onboarding

## Data Flow

### Client-Server Communication
1. Frontend makes API requests via fetch with JSON payloads
2. TanStack Query handles caching, background updates, and loading states
3. Express middleware handles request logging and error processing
4. Drizzle ORM manages database interactions with type safety

### State Management
- Server state managed by TanStack Query with automatic caching
- Local UI state handled by React hooks
- No global client state management (Redux/Zustand) - keeps it simple

### Geographic Features
- Geolocation API integration for user location detection
- Distance calculations for nearby business discovery
- Location-based search filtering

## External Dependencies

### Core Technologies
- **@neondatabase/serverless**: PostgreSQL database driver optimized for serverless
- **Drizzle ORM**: Type-safe database operations
- **TanStack Query**: Server state management and caching
- **Radix UI**: Accessible component primitives

### Development Tools
- **Vite**: Fast build tool with HMR
- **TypeScript**: Type safety across the stack
- **ESBuild**: Production bundling
- **TSX**: TypeScript execution for development

### Styling and UI
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **shadcn/ui**: Pre-built component library

## Authentication System

### Security Features
- **JWT Tokens**: 24-hour expiration with secure secret key
- **Password Requirements**: Minimum 8 characters, 1 uppercase, 1 number, 1 special character
- **bcrypt Hashing**: Secure password encryption with salt rounds
- **Email Validation**: Unique email constraint with proper validation
- **Form Validation**: Client and server-side validation with clear error messages

### User Flow
- **Registration Flow**: Separate dedicated page (/register) for new users
- **Login Flow**: Dedicated login page (/auth) for existing users
- **Navigation Logic**: 
  - "Entrar" button → Login page
  - "Faça Parte" button → Registration page
  - "Começe Explorando Hoje" button → Registration page

## Deployment Strategy

### Build Process
1. Frontend built with Vite to `dist/public`
2. Backend bundled with ESBuild as ESM module
3. Database migrations handled via Drizzle Kit
4. Environment variables required: `DATABASE_URL`

### Production Setup
- Node.js application serving both API and static files
- PostgreSQL database (configured for Neon serverless)
- Single deployment artifact with embedded frontend

### Development Workflow
- Hot module reloading for both frontend and backend
- Shared TypeScript types between client and server
- Database schema changes via `npm run db:push`

### Scalability Considerations
- Serverless-ready architecture with Neon database
- Stateless session management
- Optimized bundle sizes with tree shaking
- Image optimization and lazy loading for business photos