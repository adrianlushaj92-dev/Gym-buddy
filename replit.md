# Gym Buddy - Workout Tracker

## Overview

This is a modern fitness tracking web application built with React and Express. Gym Buddy allows users to track workout sessions across customizable training days, record exercise sets with weights and reps, manage user profiles, and monitor their fitness progress over time. The app features a comprehensive workout creation system with extensive exercise selection and flexible day management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side routing
- **UI Framework**: Radix UI components with shadcn/ui styling
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query for server state, React hooks for local state
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with ESM modules
- **Database**: PostgreSQL with Drizzle ORM (DatabaseStorage implementation)
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Design**: RESTful endpoints for workouts and workout sessions
- **Data Persistence**: Full database integration with automatic schema migration

### Database Schema
- **Workouts Table**: Stores workout templates with exercises (JSON field) - shared across all users
- **Workout Sessions Table**: Stores individual workout session data with completed exercises and sets - shared across all users
- **User Settings Table**: Stores user preferences including current week number and max training days - shared across all users
- **User Profile Table**: Stores user personal information (name, weight, timestamps) - shared across all users
- **Workout Days Table**: Junction table for many-to-many relationship between workouts and training days
- **Schema Management**: Drizzle Kit for migrations and schema management

**Data Model**: All data is shared between users - workouts created by one user are visible to all users. This allows users to see and use workouts created by others in the community.

## Key Components

### Data Models
- **Exercise**: Template definition with muscle groups and target sets
- **SessionExercise**: Workout session specific exercise data with completed sets
- **WorkoutSet**: Individual set data with weight, reps, and completion status
- **Workout**: Day-based workout templates (3-day split)
- **WorkoutSession**: Individual workout session with duration and completion tracking

### Core Features
1. **Workout Execution**: Progressive exercise completion with set tracking
2. **Rest Timer**: Configurable rest periods between sets with modal interface
3. **Progress Tracking**: Volume calculation and workout history analysis
4. **Multi-Day Split**: Support for 3-day workout rotation
5. **Real-time Updates**: Live workout timer and progress indicators
6. **Swipe-to-Delete**: Swipe left on in-progress workouts to delete them
7. **Week Tracking**: Editable week number to track workout progression
8. **Empty Weight Fields**: Weight inputs start completely blank for user customization
9. **Decimal Weight Support**: All weight inputs support decimal values (e.g., 22.5kg, 45.75kg)
10. **Custom Workout Creation**: Comprehensive workout builder with exercise library and custom options
11. **Workout Previews**: Expandable dropdowns showing exercise details without starting workouts
12. **Workout Day Management**: Move any workout to different training days using dropdown menu
13. **Flexible Day Assignment**: Reassign workouts between training days with instant updates
14. **User Profile Management**: Personal profile with name and weight tracking
15. **Training Day Expansion**: Add/remove training days beyond the default 3-day split
16. **Finish Workout Button**: Prominent button at bottom of active workouts to complete and save sessions
17. **Auto Day Progression**: Automatically advances to next training day after completing a workout

### UI Components
- **Bottom Navigation**: Tab-based navigation for mobile-first design
- **Exercise Cards**: Interactive cards for set completion and weight/rep input
- **Workout Tabs**: Day selection interface for workout types
- **Timer Components**: Rest timer modal and workout duration tracking
- **Progress Displays**: Visual progress indicators and statistics

## Data Flow

### Workout Session Flow
1. User selects workout day (1-3)
2. System creates new workout session from template
3. User progresses through exercises, completing sets
4. Real-time progress tracking updates UI
5. Session completion saves final data to database

### State Management
- **Server State**: TanStack Query manages API data fetching and caching
- **Local State**: React hooks handle workout session state and UI interactions
- **Session Storage**: In-memory storage class provides data access layer

### API Endpoints
- `GET /api/workouts` - Fetch all workout templates
- `GET /api/workouts/:id` - Fetch specific workout
- `POST /api/workouts` - Create new custom workout
- `PUT /api/workouts/:id` - Update workout (for day reassignment)
- `DELETE /api/workouts/:id` - Delete custom workout (with confirmation)
- `POST /api/workout-sessions` - Create new workout session
- `PUT /api/workout-sessions/:id` - Update workout session
- `DELETE /api/workout-sessions/:id` - Delete workout session
- `GET /api/user-settings` - Fetch user settings including current week
- `PUT /api/user-settings` - Update user settings
- `POST /api/add-training-day` - Add new training day
- `DELETE /api/training-day/:day` - Delete training day and shift remaining days
- `GET /api/profile` - Fetch user profile data
- `POST /api/profile` - Create new user profile
- `PUT /api/profile` - Update existing user profile

## External Dependencies

### Database
- **Neon Database**: Serverless PostgreSQL for data persistence
- **Drizzle ORM**: Type-safe database queries and schema management
- **Connection**: Environment variable based connection string

### UI Libraries
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Component variant management

### Development Tools
- **TypeScript**: Type safety across frontend and backend
- **Vite**: Fast development server and build tool
- **ESBuild**: Backend bundling for production
- **Replit Integration**: Development environment optimization

## Deployment Strategy

### Build Process
1. **Frontend Build**: Vite compiles React app to static assets
2. **Backend Build**: ESBuild bundles Express server for Node.js
3. **Database Setup**: Drizzle migrations ensure schema consistency

### Production Configuration
- **Static Assets**: Frontend serves from `/dist/public`
- **API Server**: Express serves API routes and static files
- **Database**: Environment-based PostgreSQL connection
- **Process Management**: Single Node.js process handles all requests

### Development vs Production
- **Development**: Vite dev server with HMR, in-memory storage fallback
- **Production**: Optimized bundles, PostgreSQL database, static file serving

The application uses a monorepo structure with shared TypeScript types between frontend and backend, ensuring type safety across the full stack. The mobile-first design approach prioritizes touch interactions and responsive layouts for optimal user experience during workouts.

## Recent Changes and Updates

### July 22, 2025 - Major Bug Fixes and Auto-Progression Feature
✓ **Database Schema Issues Resolved**: Fixed critical database schema mismatches that prevented app from loading
✓ **Auto-Progression Implemented**: After completing a workout, app automatically switches to next day's workout (Day 1 → Day 2 → Day 3 → Day 1)
✓ **Finish Workout Enhancement**: Improved finish workout functionality with proper state management and query invalidation
✓ **TypeScript Fixes**: Resolved all TypeScript errors related to JSON type casting for exercises and sessions
✓ **Database Fully Operational**: All API endpoints working correctly, workout sessions creating and updating successfully

### Current Status
- App loads properly with all workout data displaying
- Automatic progression to next training day after workout completion
- Decimal weight support fully functional
- Database persistence working with PostgreSQL backend
- All critical functionality restored and enhanced