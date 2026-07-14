# Skilld - Registry for Agentic Intelligence

A high-performance registry for procedural agentic skills, built with [TanStack Start](https://tanstack.com/start). Discover, publish, and operate reusable agent capabilities from a route-driven workspace.

## 🚀 Tech Stack Overview

This project is built on **TanStack Start**, a modern full-stack React framework that represents the next evolution of the TanStack ecosystem. TanStack Start combines the best of TanStack's libraries into a cohesive, production-ready framework for building type-safe, high-performance web applications.

### Core TanStack Technologies Used

#### 1. **TanStack Start** (Framework Foundation)
- **Purpose**: Full-stack React framework with SSR/SSG capabilities
- **Usage**: Application framework providing file-based routing, server functions, and build tooling
- **Key Features**: 
  - File-based routing with automatic route generation
  - Server-side rendering and static generation
  - Built-in server functions for seamless client-server communication
  - TypeScript-first architecture with full type safety

#### 2. **TanStack Router** (Routing & Navigation)
- **Purpose**: Type-safe routing with advanced data loading
- **Usage**: 
  - File-based routing system in `src/routes/`
  - Route loaders for data fetching (`loader` in route definitions)
  - Type-safe navigation with `Link` component and `useRouter` hook
  - Nested routes and layouts via `Outlet` component
  - Route parameters and search params handling
- **Implementation Examples**:
  ```tsx
  // Route definition with loader
  export const Route = createFileRoute("/skills")({
    component: SkillsPage,
    loader: () => getSkills({ data: { searchTerm: "", limit: 50 } }),
  });
  
  // Type-safe navigation
  router.navigate({ to: "/sign-in/$" });
  ```

#### 3. **TanStack Query** (Data Fetching & Caching)
- **Purpose**: Powerful data synchronization and caching
- **Usage**:
  - Query client integration with router context
  - Server-side rendering integration via `@tanstack/react-router-ssr-query`
  - Devtools integration for debugging
  - Automatic cache invalidation with `router.invalidate()`
- **Key Integration**: 
  ```tsx
  // Router-Query integration in src/router.tsx
  setupRouterSsrQueryIntegration({ router, queryClient: context.queryClient });
  ```

#### 4. **TanStack DevTools** (Development Experience)
- **Purpose**: Comprehensive debugging and monitoring
- **Usage**:
  - Router devtools panel for route inspection
  - Query devtools for data fetching monitoring
  - Unified devtools interface with plugin system
- **Implementation**: Integrated in root layout with multiple plugins

### Additional TanStack Packages

- **@tanstack/react-devtools**: Core devtools infrastructure
- **@tanstack/react-query-devtools**: Query-specific debugging tools
- **@tanstack/react-router-devtools**: Router-specific debugging tools
- **@tanstack/react-router-ssr-query**: Server-side rendering integration for Query
- **@tanstack/router-plugin**: Vite plugin for route generation
- **@tanstack/devtools-vite**: Vite integration for devtools

## 🎯 Project Impact & Architecture

### Application Purpose
**Skilld** serves as a centralized registry for agentic AI capabilities, enabling developers to:
- Discover reusable agent skills and components
- Publish and share their own agentic implementations
- Access installation commands and usage examples
- Track downloads and bookmarks for popular skills

### TanStack Integration Depth

This project demonstrates **extensive usage** of the TanStack ecosystem across multiple dimensions:

#### **Routing Architecture** (High Integration)
- File-based routing with 7+ route files
- Complex route patterns including dynamic routes (`skills.$skillId.tsx`)
- Route loaders for server-side data fetching
- Nested routes with layout components
- Type-safe route parameters and navigation
- Search state management via URL parameters

#### **Data Management** (High Integration)
- Server functions using `createServerFn` for all database operations
- Integration with Supabase for persistent storage
- Type-safe server function validators
- Automatic cache invalidation on data mutations
- SSR-compatible data fetching patterns

#### **Type Safety** (Complete Integration)
- Full TypeScript coverage across all TanStack APIs
- Type-safe route parameters and loaders
- Typed server function inputs/outputs
- Router context typing with custom interfaces
- Generated route tree with full type information

#### **Development Experience** (High Integration)
- Comprehensive devtools setup with multiple plugins
- Hot module replacement via Vite
- Route generation automation
- React Compiler integration for performance
- Biome for linting and formatting

## 🏗️ Architecture Highlights

### Server Function Pattern
The project extensively uses TanStack Start's server functions for all backend operations:

```tsx
// Example: Server function with validation
export const getSkills = createServerFn({ method: 'GET' })
  .validator((input: unknown) => {
    const data = input as { searchTerm?: string; limit?: number };
    return {
      searchTerm: data.searchTerm || '',
      limit: data.limit || 50,
    };
  })
  .handler(async ({ data }) => {
    // Database operations
    const { data: skills } = await supabase
      .from('skills')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(data.limit);
    return skills || [];
  });
```

### Route-Loader Pattern
Data fetching is primarily handled through route loaders:

```tsx
export const Route = createFileRoute("/")({
  component: Home,
  loader: () => getSkills({ data: { searchTerm: "", limit: 10 } }),
});

function Home() {
  const skills = Route.useLoaderData(); // Type-safe data access
  // Component logic
}
```

### Middleware Integration
TanStack Start's middleware system is used for security:

```tsx
// CSRF and Clerk authentication middleware
export const startInstance = createStart(() => ({
  requestMiddleware: [csrfMiddleware, clerkMiddleware()],
}));
```

## 🔧 Additional Technologies

### Authentication
- **Clerk**: Authentication and user management
- **@clerk/tanstack-react-start**: TanStack Start-specific Clerk integration

### Database
- **Supabase**: PostgreSQL database and real-time capabilities
- **@supabase/supabase-js**: Supabase client for database operations
- **@supabase/ssr**: Server-side rendering support

### Styling
- **Tailwind CSS v4**: Utility-first CSS framework
- **@tailwindcss/vite**: Vite plugin for Tailwind
- **lucide-react**: Icon library

### Development Tools
- **Vite**: Build tool and dev server
- **TypeScript**: Type safety
- **Biome**: Linting and formatting
- **Vitest**: Testing framework
- **React Compiler**: Automatic React optimizations

## 📊 TanStack Usage Summary

| Component | Usage Level | Integration Points |
|-----------|-------------|-------------------|
| **TanStack Start** | Core Framework | App initialization, build config, server functions |
| **TanStack Router** | Extensive | 7+ routes, loaders, navigation, type safety |
| **TanStack Query** | High | Data caching, SSR integration, devtools |
| **TanStack DevTools** | High | Router + Query devtools, unified interface |
| **Type Safety** | Complete | Full TypeScript coverage, generated types |

## 🚦 Getting Started

### Installation
```bash
npm install
```

### Development
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Testing
```bash
npm run test
```

## 🔐 Environment Setup

Create a `.env.local` file with:

```bash
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_key
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 📁 Project Structure

```
src/
├── components/          # Reusable UI components
├── integrations/        # Third-party service integrations
│   ├── posthog/        # Analytics
│   └── tanstack-query/ # Query configuration
├── lib/                # Utility functions and server actions
├── routes/             # File-based routes
│   ├── __root.tsx      # Root layout
│   ├── index.tsx       # Home page
│   ├── skills.tsx      # Skills listing
│   └── skills.$skillId.tsx  # Skill detail
├── router.tsx          # Router configuration
├── start.ts            # TanStack Start middleware
└── styles.css          # Global styles
```

## 🎨 Key Features

1. **Type-Safe Routing**: All routes are fully typed with TypeScript
2. **Server Functions**: Seamless client-server communication
3. **Data Loading**: Optimistic UI with route loaders
4. **Authentication**: Clerk integration with protected routes
5. **Real-time Updates**: Supabase integration for live data
6. **SEO Friendly**: Server-side rendering for optimal performance
7. **Developer Experience**: Comprehensive devtools and hot reloading

## 🔗 Learn More

- [TanStack Documentation](https://tanstack.com)
- [TanStack Start](https://tanstack.com/start)
- [TanStack Router](https://tanstack.com/router)
- [TanStack Query](https://tanstack.com/query)
- [Clerk Documentation](https://clerk.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
