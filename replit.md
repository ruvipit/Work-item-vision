# Overview

This is a full-stack web application built with Express.js backend and React frontend, implementing a Jira-like project management interface with Atlassian Design System components. The project uses a monorepo structure with shared TypeScript schemas and includes features like Space Boards (Big B boards), multiple view types (List, Board, Timeline, Calendar), and a unified control bar with responsive behavior. Space Boards are filtered views of work items that maintain the same UI structure as regular spaces, using the shared ProjectHeader component for consistency.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development practices
- **Routing**: Wouter for lightweight client-side routing with path-based navigation
- **State Management**: TanStack React Query for server state management and data fetching
- **UI Components**: Atlassian Design System (@atlaskit) as the primary component library, providing enterprise-grade components with consistent design patterns
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: CSS-in-JS through Atlaskit components with custom CSS for global styles

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API development
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Database ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Session Management**: Express session middleware with configurable storage backends
- **Development**: Hot reloading with automatic server restart and error handling

## Data Storage Solutions
- **Database**: PostgreSQL configured through Drizzle ORM with migration support
- **Schema Management**: Shared TypeScript schemas between frontend and backend using Zod for validation
- **Storage Interface**: Abstracted storage layer with in-memory implementation for development and database implementation for production
- **Migrations**: Drizzle Kit for database schema migrations and version control

## Authentication and Authorization
- **Strategy**: Passport.js with local strategy for username/password authentication
- **Session Storage**: Express sessions with PostgreSQL backend (connect-pg-simple) for production scalability
- **Security**: Session-based authentication with secure cookie configuration
- **User Management**: User schema with username/password fields and unique constraints

## Development Experience
- **Monorepo Structure**: Shared code between client/server with path aliases for clean imports
- **Type Safety**: End-to-end TypeScript with shared schemas and validation
- **Hot Reloading**: Vite development server with Express integration for seamless development
- **Error Handling**: Runtime error overlays and comprehensive error boundaries
- **Code Organization**: Clear separation between client, server, and shared code with standardized folder structure

# External Dependencies

## Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL driver for cloud database connections
- **drizzle-orm**: Type-safe ORM with PostgreSQL support for database operations
- **express**: Web application framework for building RESTful APIs
- **react**: UI library for building interactive user interfaces
- **vite**: Build tool and development server for fast frontend development

## UI Component Library
- **@atlaskit/***: Comprehensive design system including navigation, forms, buttons, avatars, and layout components
- **@atlaskit/tokens**: Design tokens for consistent spacing, colors, and typography
- **@atlaskit/navigation-system**: Complete navigation solution with top nav and side nav components

## Development Tools
- **drizzle-kit**: CLI tool for database migrations and schema management
- **@replit/vite-plugin-cartographer**: Replit-specific development enhancements
- **typescript**: Static type checking and modern JavaScript features
- **esbuild**: Fast JavaScript bundler for production builds

## Authentication & Session Management
- **passport**: Authentication middleware with strategy-based approach
- **passport-local**: Local username/password authentication strategy
- **express-session**: Session middleware for user state management
- **connect-pg-simple**: PostgreSQL session store for production deployments

## Data Validation & Utilities
- **zod**: Schema validation library for runtime type checking
- **date-fns**: Date manipulation utilities for consistent date handling
- **wouter**: Lightweight routing library for client-side navigation
- **@tanstack/react-query**: Server state management and data fetching library