# Miun - Local Business Discovery Platform

## Overview
Miun is a comprehensive local discovery platform that connects users to local businesses across all categories including food & drinks, health & wellness, hotels & accommodation, leisure & entertainment, and various services. The platform features a modern, dark-themed interface with personalized recommendations, community reviews, and an intuitive mobile-first experience for discovering and exploring everything their region has to offer.

## User Preferences
Preferred communication style: Simple, everyday language.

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
- **Users**: Authentication and profile management
- **Categories**: Business categorization with icons and slugs
- **Businesses**: Core business entities with location, ratings, and metadata
- **Favorites**: User-business relationships for saved items
- **Reviews**: User feedback system with ratings and comments

### API Structure
RESTful endpoints organized by resource:
- `/api/categories` - Category management
- `/api/businesses` - Business CRUD with search and filtering
- `/api/favorites` - User favorite management
- `/api/reviews` - Review system

### Frontend Pages
- **Home**: Featured businesses, categories, and search interface
- **Search**: Advanced filtering and results display
- **Business Details**: Comprehensive business information and reviews
- **Favorites**: User's saved businesses
- **Profile**: User account management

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

## File Management Features

### Profile Image Upload System
- **Automatic cleanup**: Profile images are automatically deleted when replaced or removed
- **Storage optimization**: Only one profile image per user is maintained at any time
- **Scope limitation**: Automatic deletion only applies to profile images (/uploads/profiles/)
- **Preview system**: Users see immediate preview before confirming changes
- **Validation**: File type (images only) and size (5MB max) restrictions
- **Error handling**: Graceful fallback if file deletion fails

## Recent Changes: Latest modifications with dates

### July 25, 2025 - Complete Database Integration for Business Dashboard
- **Replaced MemStorage with DatabaseStorage**: Implemented full PostgreSQL database integration replacing in-memory storage
- **New Database Schema**: Added business_categories table and extended businesses table with instagram, working_hours, photos, is_verified, updated_at columns
- **Business Profile Management API**: Created complete RESTful endpoints for dashboard "Meu negócio" functionality:
  - PUT /api/business/dashboard/info - Update basic business information
  - PUT /api/business/dashboard/categories - Update business categories
  - GET /api/business/dashboard/categories - Get business categories
  - PUT /api/business/dashboard/location - Update business location
  - PUT /api/business/dashboard/details - Update business details (description, Instagram, price range, working hours)
  - PUT /api/business/dashboard/photos - Upload/manage business photos (up to 6 photos)
  - GET /api/business/dashboard/business - Get business by owner ID
- **Data Validation**: Implemented Zod validation schemas for all dashboard forms with proper error handling
- **Real Database Persistence**: All dashboard configurations now persist to PostgreSQL with proper foreign key relationships
- **Photo Management**: Array-based photo storage with validation for maximum 6 photos per business
- **Business-Owner Relationship**: Established proper linking between business_users and businesses via owner_id field

### July 25, 2025 - Automatic Database Cleanup System for Storage Optimization
- **Orphaned Photo Cleanup**: Automatic removal of photos not associated with any saved business or user profile
- **Empty Business Data Cleanup**: Removes businesses without essential information (name, description, address) and no owner
- **Orphaned Categories Cleanup**: Removes business categories that reference non-existent businesses or categories
- **Unsaved Profile Cleanup**: Removes incomplete user profiles after 24 hours and orphaned business users after 48 hours
- **Automatic Scheduling**: System runs full cleanup every 6 hours starting 5 minutes after server start
- **Background Processing**: Photo cleanup runs automatically after photo uploads without blocking user requests
- **Administrative Endpoint**: POST /api/business/admin/cleanup for manual database cleanup execution
- **Storage Efficiency**: Only maintains data for completed/saved profiles and active businesses, optimizing database space

### July 25, 2025 - Real-Time "Ao Seu Redor" Location Discovery System
- **Real-Time Business Discovery**: System connects dashboard-configured businesses to users through live location-based proximity filtering
- **GET /api/businesses/nearby Endpoint**: Advanced location filtering with neighborhood, city, state, and ZIP code parameters
- **Smart Proximity Algorithm**: Tiered scoring system - neighborhood/ZIP (100 points), city (50 points), state (10 points)
- **Live Data Integration**: All business information pulled directly from PostgreSQL database in real-time, no mock data
- **Interactive Location Interface**: Users can configure their location in real-time to discover nearby businesses instantly
- **Visual Proximity Indicators**: Color-coded badges (green=same neighborhood, yellow=same city, orange=same state)
- **Authentic Business Data**: System uses only real businesses configured through dashboard with complete location information
- **Cross-Reference System**: Live matching between user location and business location data ensures accurate proximity results

### July 25, 2025 - Complete Homepage Section Organization
- **Section Structure Reorganized**: Final homepage layout - Hero → Melhores Experiências → Categorias → Principais Destaques → Ao Seu Redor → Estatísticas
- **Removed Duplicate "Ao Seu Redor"**: Eliminated example/fake business cards section, maintaining only real database data
- **Premium "Principais Destaques" Cards**: Restored showcase section with gradient effects, hover animations, and premium badges
- **Clean Data Flow**: Single authentic data source for location-based discovery, no placeholder content
- **Visual Hierarchy Maintained**: Proper spacing and positioning of all sections for optimal user experience

### July 25, 2025 - Enhanced Business Card Design for "Ao Seu Redor" Section
- **Premium Card Styling**: Applied gradient backgrounds, backdrop blur effects, and hover animations consistent with platform design
- **Visual Hierarchy Improvement**: Enhanced typography with gradient text effects on hover and better information organization
- **Interactive Elements**: Added scale transform on hover and smooth border color transitions
- **Badge System Enhancement**: Improved proximity badges, verification badges, and category tags with better positioning
- **Content Optimization**: Streamlined information display with better spacing, icons, and visual indicators
- **Responsive Design**: Maintained aspect ratios and optimized layout for different screen sizes

### July 25, 2025 - Standardized "Ao Seu Redor" Card Information Layout
- **Structured Information Hierarchy**: Standardized card preview format - Foto → Nome → Categoria → Avaliação Média → Descrição → Localização (Bairro, Estado) → Favoritos → Faixa de Preço
- **Premium Visual Elements**: Enhanced category badges with gradient backgrounds and borders for premium feel
- **Location Simplification**: Display shows only neighborhood and state for cleaner presentation
- **Favorites Integration**: Heart button with favorite count display for user engagement metrics
- **Rating Presentation**: Clear star rating with "Avaliação média" label for better context
- **Consistent Spacing**: Optimized margin and padding for uniform card appearance across the section

### July 25, 2025 - Enhanced Tinder-Style Business Profile (PADRÃO UNIVERSAL)
- **Premium Photo Display**: Full-width 224px height photo with enhanced navigation dots, gradient indicators, and smooth transitions
- **Interactive Action Buttons**: Gradient primary CTA with hover animations, scale transforms, and enhanced shadow effects
- **Enhanced Card System**: All info cards feature gradient accent dots, hover state transitions, and micro-interactions
- **Visual Feedback**: Photo navigation with gradient dots, scale animations, and color transitions for active states
- **Improved Typography**: Section headers with gradient accent dots and hover color transitions
- **Description Card**: Dedicated "Sobre" section with subtle background and gradient accent
- **Empty State Enhancement**: Reviews section with gradient icon background and encouraging micro-copy
- **Unified Hover Effects**: Consistent border color transitions and hover states across all interactive elements
- **Mobile-Optimized**: 512px max-width container with touch-friendly interactions and premium visual hierarchy
- **Universal Implementation**: Enhanced design standard for ALL businesses accessed from any platform section

### July 25, 2025 - Standardized Business Details Page Template (MODELO PADRÃO UNIVERSAL)
- **Universal Template Structure**: Created standardized business details page layout that applies to ALL future businesses
- **Modular Component System**: Page template with configurable sections based on available business data:
  - Hero section with photo gallery and booking CTA
  - Business description and amenities
  - Host/Owner information section with contact button
  - Policies section (cancellation, house rules, safety, age policies)
  - FAQ section with expandable questions
  - Location section with map placeholder
  - Reviews system with rating display
  - Action sidebar with reservation, contact, and social buttons
- **Dynamic Content Rendering**: Each section only displays when business has relevant data configured
- **Consistent Premium Design**: All cards use gradient backgrounds, backdrop blur, and Miun color scheme
- **Responsive Layout**: Two-column desktop layout with sticky sidebar, single-column mobile
- **Scalable Architecture**: Template automatically adapts to different business types and information completeness
- **Data-Driven Display**: All content pulled from "Meu negócio" dashboard configurations with real-time synchronization
- **Code Documentation**: Comprehensive inline comments documenting standardization rules and template structure
- **Universal Implementation**: All future businesses automatically inherit this standardized layout and functionality
- **Conditional Rendering**: Sections only display when business has relevant configured data (amenities, policies, FAQs, etc.)
- **Consistent Branding**: Standardized Miun color scheme, typography, and interaction patterns across all business pages

### July 25, 2025 - Universal Business Username System Implementation
- **Unique Business Usernames**: Each business now has a required unique username for individual identification and data management
- **Database Schema Update**: Added `username` field to `business_users` table with unique constraint and validation
- **Authentication System Enhancement**: Business login now uses username instead of email for improved user experience
- **Username Validation**: Implemented regex validation (letters, numbers, underscore, hyphen) with 3-30 character length requirement
- **Duplicate Prevention**: System prevents username conflicts during registration and profile updates
- **Dashboard Integration**: Business info form now includes username field for profile management
- **Backend Storage Support**: Added `getBusinessUserByUsername` method to both MemStorage and DatabaseStorage
- **Form Updates**: Updated business registration and login forms to include username field with proper validation
- **Profile Management**: Username can be updated through dashboard with conflict detection and error handling
- **Universal User Identification**: Each business has individual username for precise data routing and management

### July 25, 2025 - Universal Business Details Standards Implementation
- **Web/Mobile Route Separation**: Established distinct standards for `/app/business/:id` (web) and `/app/business/:id/mobile` (mobile)
- **Photo Gallery Standards**: Web uses Airbnb grid layout (1 large + 4 small), Mobile uses single-photo swipe navigation
- **Enhanced Mobile Swipe**: Fluid animations with drag feedback, transition prevention, and touch optimization
- **Premium Bottom Bar Design**: Mobile version features reorganized layout with better spacing and modern styling
- **Universal Template System**: Both versions automatically inherit standardized layouts for ALL future businesses
- **Design Consistency**: Maintained Miun branding while optimizing for platform-specific user experiences
- **Performance Optimization**: Smooth 300ms transitions and intelligent touch handling for professional mobile feel

### July 25, 2025 - Universal Airbnb-Style Business Details Page (WEB VERSION STANDARD)
- **Perfect Photo Grid Layout**: Established standard Airbnb-inspired layout with 1 large main photo (2 columns) + 4 smaller photos in 2x2 grid
- **Harmonious Visual Alignment**: Implemented max-width container (max-w-7xl) with consistent 3px gaps and rounded-2xl borders for premium feel
- **Premium Action Buttons**: Positioned action buttons (favorite, share, view all photos) in top-right with backdrop blur and shadows
- **Interactive Photo Experience**: Hover effects with scale transforms, overlay transitions, and click-to-expand functionality
- **Smart Photo Handling**: "+N fotos" overlay on last photo when more than 5 images exist, empty slots filled with placeholder icons
- **Universal Implementation**: This layout is now the STANDARD for ALL business pages accessed via `/app/business/:id` route
- **Mobile Separation Maintained**: Web version uses Airbnb grid layout while mobile version (`/app/business/:id/mobile`) uses optimized mobile design
- **Responsive Excellence**: Perfectly proportioned images with object-cover ensuring visual consistency across all business types

### July 25, 2025 - Universal Business Details Page Standards (WEB + MOBILE)

#### WEB VERSION STANDARD (Route: `/app/business/:id`)
- **Airbnb-Inspired Photo Grid**: Standard 1 large main photo (2 columns) + 4 smaller photos in 2x2 grid layout
- **Premium Action Buttons**: Top-right positioned with backdrop blur, shadows, and hover effects
- **Smart Photo Handling**: "+N fotos" overlay on last photo, empty slots with placeholder icons
- **Responsive Excellence**: Object-cover images with consistent proportions across all business types
- **Universal Implementation**: ALL businesses accessed via web route use this standardized layout

#### MOBILE VERSION STANDARD (Route: `/app/business/:id/mobile`)
- **Single Photo Display**: Shows ONE photo at a time with fluid swipe navigation
- **Enhanced Swipe System**: 300ms animations, drag feedback, intelligent touch handling preventing multiple transitions
- **Premium Bottom Bar**: Black background with blur, organized pricing/rating layout, larger action buttons
- **Collapsible Content**: Accordion-style sections optimized for mobile screen space
- **Touch-Optimized**: All interactions designed for mobile-first experience

#### UNIVERSAL DESIGN ELEMENTS
- **Miun Color Palette**: Orange-pink gradients, dark backgrounds, consistent branding
- **Photo Navigation**: Web uses grid + modal, Mobile uses swipe-only approach
- **Action Consistency**: Same button functionality across both versions
- **Content Parity**: Both versions display identical business information
- **Responsive Standards**: Automatic adaptation based on device/screen size