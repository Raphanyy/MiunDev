# Miun - Local Business Discovery Platform

## Overview
Miun is a comprehensive local discovery platform connecting users to local businesses across diverse categories (food & drinks, health & wellness, hotels & accommodation, leisure & entertainment, services). The platform features a modern, dark-themed interface with personalized recommendations, community reviews, and an intuitive mobile-first experience for discovering and exploring local offerings. The business vision is to become the go-to platform for local discovery, offering a seamless and engaging experience for both users and businesses.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter
- **State Management**: TanStack Query for server state
- **UI Components**: shadcn/ui with Radix UI
- **Styling**: Tailwind CSS with custom CSS variables
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Database ORM**: Drizzle ORM (PostgreSQL dialect)
- **Session Management**: Express sessions with PostgreSQL store

### Design System
- **Theme**: Dark-first with Miun branding (black backgrounds, orange/pink accents).
- **Typography**: System fonts (Inter, SF Pro, Manrope, Space Grotesque).
- **Components**: Consistent card-based layouts with rounded corners.
- **Responsive**: Mobile-first design with distinct mobile (bottom navigation) and desktop (top navbar) layouts.
- **Universal Templates**: Standardized designs for business cards and detail pages (e.g., Airbnb-style photo grids for web, swipe for mobile).

### Key Features & Design Decisions
- **Database Schema**: Comprehensive for Users, Categories, Businesses, Favorites, Reviews.
- **API Structure**: RESTful, organized by resource.
- **Data Flow**: Client-server communication via fetch and TanStack Query; Drizzle ORM for type-safe database interactions.
- **State Management**: Server state managed by TanStack Query; local UI state with React hooks.
- **Geographic Features**: Geolocation, distance calculations, and location-based search filtering ("Ao Seu Redor" system with proximity scoring).
- **Profile Image Uploads**: Automatic cleanup, storage optimization, validation (image type, size), and preview system.
- **Business Dashboard Integration**: Full PostgreSQL integration for business profile management (info, categories, location, details, photos).
- **Automatic Database Cleanup**: Scheduled removal of orphaned data (photos, businesses, categories, incomplete profiles) for storage efficiency.
- **Universal Business Username System**: Unique username for each business for identification and management.
- **Standardized Business Details Pages**: Modular component system for rendering dynamic content based on business data, ensuring consistent branding and responsiveness across web and mobile.
- **Automatic Business Page Generation System**: When businesses complete their profile (basic info, category, location, description, photos, working hours), the platform automatically activates their public page, making it visible to users without manual intervention. Real-time profile completeness validation ensures immediate activation upon completion.
- **Empty New Business Profiles**: New business accounts are created with completely empty profiles (no pre-filled data) requiring users to fill all mandatory fields before activation. This prevents auto-deactivation issues and ensures data authenticity.
- **Rigorous Search Filtering System**: Implemented strict category and amenity filtering logic that ensures businesses only appear in search results if they exactly match the specified criteria. Businesses must belong to the exact category searched and possess all requested amenities for inclusion in results.
- **Complete 16-Amenities System**: Synchronized frontend and backend with all 16 available amenities (Wi-Fi gratuito, Ar condicionado, Estacionamento, Acessibilidade, Pet friendly, Delivery, Cartão de crédito, Ambiente climatizado, Música ao vivo, TV, Banheiro, Área externa, Área fumante, Playground, Área VIP, Serviço de mesa) with intelligent synonym mapping for natural language search.

## External Dependencies

- **@neondatabase/serverless**: PostgreSQL database driver
- **Drizzle ORM**: Type-safe database operations
- **TanStack Query**: Server state management and caching
- **Radix UI**: Accessible component primitives
- **Vite**: Fast build tool
- **TypeScript**: Language for type safety
- **ESBuild**: Production bundling
- **TSX**: TypeScript execution for development
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library
- **shadcn/ui**: Pre-built component library