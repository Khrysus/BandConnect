# BandMate - Musician Social Network Platform

## Overview

BandMate is a social network platform designed to connect musicians, facilitate collaboration, and enable music sharing. The platform features AI-powered matching to help musicians find compatible collaborators based on their instruments, genres, and goals. Users can upload audio/video content, message other musicians, discover matches, and build their musical network.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React with TypeScript
- Single-page application using Wouter for client-side routing
- Component library: Radix UI primitives with shadcn/ui components
- Styling: Tailwind CSS with custom design system
- State management: TanStack Query (React Query) for server state
- Form handling: React Hook Form with Zod validation

**Design System**:
- Dark mode primary with light mode support via theme provider
- Custom color palette with vibrant purples and pinks for brand identity
- Typography: Inter (primary) and Outfit (display/headers) fonts
- Component variants follow "New York" shadcn style with custom border radiuses

**Key UI Patterns**:
- Sidebar navigation for authenticated users
- Card-based content presentation for uploads and user profiles
- Badge system for displaying instruments, genres, and user attributes
- Toast notifications for user feedback

### Backend Architecture

**Runtime**: Node.js with Express.js
- TypeScript-based server with ESM modules
- Session-based authentication using express-session
- RESTful API design pattern
- Middleware for request logging and error handling

**Authentication & Authorization**:
- Password hashing with bcryptjs (10 salt rounds)
- Session-based auth with HTTP-only cookies
- User sessions stored server-side (7-day expiration)
- Protected routes require authenticated session

**API Structure**:
- `/api/auth/*` - Authentication endpoints (signup, login, logout, session check)
- `/api/users/*` - User profile management and discovery
- `/api/uploads/*` - Music/video content upload and retrieval
- `/api/comments/*` - Comment system for uploads
- `/api/messages/*` - Direct messaging between users
- `/api/matches/*` - AI-powered musician matching

### Data Storage

**Database**: PostgreSQL (via Neon serverless)
- ORM: Drizzle ORM with connection pooling
- Schema management: Drizzle Kit for migrations
- WebSocket constructor for Neon serverless compatibility

**Schema Design**:
- **Users**: Core identity with musical profile (instruments, genres, looking for)
- **Uploads**: Audio/video content with metadata (title, description, file URLs, duration)
- **Comments**: Threaded discussions on uploads
- **Messages**: Direct messaging with read status tracking
- **Matches**: AI-generated compatibility scores between users
- **Follows**: Social graph for user connections

**Data Relationships**:
- Cascade deletes for user-owned content (uploads, comments, messages)
- Many-to-many relationships via array fields (instruments, genres)
- Timestamp tracking for all entities

### External Dependencies

**AI Integration**:
- **OpenAI GPT-5**: Powers the musician matching algorithm
- Analyzes user profiles (instruments, genres, bio, goals) to generate compatibility scores
- Returns structured JSON responses with match scores (0-100) and explanations
- Filters results to only include matches scoring 50+

**Cloud Services**:
- **Neon Database**: Serverless PostgreSQL hosting
- WebSocket-based connection for edge compatibility
- Connection pooling for performance

**Development Tools**:
- **Vite**: Frontend build tool with HMR and development server
- **Replit Plugins**: Cartographer (mapping) and dev banner for Replit environment
- **esbuild**: Server-side bundling for production builds

**File Storage**:
- Application expects file URLs for uploads (audio/video)
- No current integrated storage solution (URLs are stored as text)
- Thumbnail URLs stored separately for video content

**Session Management**:
- Sessions persisted via express-session
- Production environment uses secure cookies
- Session secret from environment variable with fallback

**Typography & Assets**:
- Google Fonts CDN: Inter and Outfit font families
- Generated images stored in `attached_assets` directory
- Font preconnection for performance optimization