# 🏗️ Green Quote - Recommended Folder Structure

## 📁 Complete Project Structure

```
green-quote-solar/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Route groups for auth pages
│   │   ├── login/
│   │   │   └── page.tsx
│   │   ├── register/
│   │   │   └── page.tsx
│   │   └── layout.tsx            # Auth-specific layout
│   ├── (dashboard)/              # Protected dashboard routes
│   │   ├── admin/
│   │   │   ├── quotes/
│   │   │   │   └── page.tsx
│   │   │   ├── users/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   ├── quotes/
│   │   │   ├── [id]/
│   │   │   │   └── page.tsx
│   │   │   ├── new/
│   │   │   │   └── page.tsx
│   │   │   └── page.tsx
│   │   └── layout.tsx            # Dashboard layout with nav
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts      # NextAuth configuration
│   │   ├── quotes/
│   │   │   ├── [id]/
│   │   │   │   └── route.ts
│   │   │   └── route.ts
│   │   ├── users/
│   │   │   └── route.ts
│   │   ├── pricing/
│   │   │   └── route.ts
│   │   └── health/
│   │       └── route.ts
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   ├── loading.tsx               # Global loading UI
│   ├── error.tsx                 # Global error UI
│   └── not-found.tsx             # 404 page
├── components/                   # Reusable UI components
│   ├── ui/                       # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── input.tsx
│   │   ├── card.tsx
│   │   ├── form.tsx
│   │   ├── table.tsx
│   │   ├── toast.tsx
│   │   └── ...
│   ├── auth/                     # Authentication components
│   │   ├── login-form.tsx
│   │   ├── register-form.tsx
│   │   ├── auth-guard.tsx
│   │   └── logout-button.tsx
│   ├── dashboard/                # Dashboard-specific components
│   │   ├── sidebar.tsx
│   │   ├── header.tsx
│   │   ├── stats-cards.tsx
│   │   └── data-table.tsx
│   ├── quotes/                   # Quote-related components
│   │   ├── quote-form.tsx
│   │   ├── quote-card.tsx
│   │   ├── quote-list.tsx
│   │   └── pricing-calculator.tsx
│   ├── common/                   # Common/shared components
│   │   ├── loading-spinner.tsx
│   │   ├── error-boundary.tsx
│   │   ├── page-header.tsx
│   │   └── database-status.tsx
│   └── providers/                # Context providers
│       ├── auth-provider.tsx
│       ├── theme-provider.tsx
│       └── toast-provider.tsx
├── lib/                          # Utilities and configurations
│   ├── auth/                     # Authentication utilities
│   │   ├── config.ts             # NextAuth configuration
│   │   ├── providers.ts          # Auth providers
│   │   └── session.ts            # Session utilities
│   ├── db/                       # Database utilities
│   │   ├── prisma.ts             # Prisma client
│   │   ├── queries/              # Database queries
│   │   │   ├── users.ts
│   │   │   └── quotes.ts
│   │   └── migrations/           # Custom migration helpers
│   ├── validations/              # Zod schemas
│   │   ├── auth.ts
│   │   ├── quote.ts
│   │   └── user.ts
│   ├── utils/                    # Utility functions
│   │   ├── cn.ts                 # Class name utility
│   │   ├── format.ts             # Formatting utilities
│   │   ├── constants.ts          # App constants
│   │   └── helpers.ts            # General helpers
│   ├── hooks/                    # Custom React hooks
│   │   ├── use-auth.ts
│   │   ├── use-quotes.ts
│   │   └── use-local-storage.ts
│   ├── services/                 # External services
│   │   ├── pricing.ts            # Pricing calculations
│   │   ├── email.ts              # Email service
│   │   └── analytics.ts          # Analytics service
│   └── types/                    # TypeScript type definitions
│       ├── auth.ts
│       ├── quote.ts
│       ├── user.ts
│       └── api.ts
├── prisma/                       # Database schema and migrations
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── public/                       # Static assets
│   ├── images/
│   ├── icons/
│   └── favicon.ico
├── styles/                       # Additional styles (if needed)
│   └── components.css
└── config files...               # Configuration files
```

## 🎯 Key Principles

### 1. **Route Groups** `(auth)` and `(dashboard)`
- Organize routes without affecting URL structure
- Separate layouts for different app sections
- Clear separation of concerns

### 2. **Component Organization**
- **`/ui`**: Pure shadcn/ui components
- **Feature folders**: Components grouped by domain
- **`/common`**: Shared components across features
- **`/providers`**: React context providers

### 3. **Lib Structure**
- **`/auth`**: All authentication logic
- **`/db`**: Database-related utilities
- **`/validations`**: Zod schemas for type safety
- **`/services`**: Business logic and external APIs
- **`/types`**: TypeScript definitions

### 4. **API Routes**
- Grouped by feature/resource
- Consistent RESTful structure
- Proper error handling and validation

## 🔧 Benefits of This Structure

✅ **Scalability**: Easy to add new features
✅ **Maintainability**: Clear separation of concerns  
✅ **Developer Experience**: Intuitive file organization
✅ **Type Safety**: Centralized type definitions
✅ **Reusability**: Modular component architecture
✅ **Testing**: Easy to test isolated modules
