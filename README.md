# Green Quote Solar

A modern full-stack application for solar energy quote management and financing solutions. Built with Next.js 15, TypeScript, and PostgreSQL, featuring comprehensive pricing calculations, user authentication, and admin dashboard.

## 🚀 Features

- **User Authentication**: Secure login/registration with Next-Auth
- **Quote Management**: Create, view, and manage solar energy quotes
- **Pricing Engine**: Automated system sizing and financing calculations
- **Risk Assessment**: A/B/C risk band classification for interest rates
- **Admin Dashboard**: Complete quote oversight and management
- **PDF Generation**: Downloadable quote reports
- **Responsive Design**: Mobile-first UI with shadcn/ui components
- **Type Safety**: Full TypeScript coverage with Prisma ORM

## 📋 Prerequisites

Before running this application, ensure you have the following installed:

### Required Software

- **Node.js** (v20 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v8 or higher) - [Installation Guide](https://pnpm.io/installation)
- **PostgreSQL** (v15 or higher) - [Download](https://www.postgresql.org/download/)
- **Docker** (optional, for containerized deployment) - [Download](https://www.docker.com/)

### System Requirements

- **RAM**: Minimum 4GB, Recommended 8GB
- **Storage**: At least 2GB free space
- **OS**: Windows 10+, macOS 10.15+, or Linux (Ubuntu 20.04+)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd green-quote-solar
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Configuration

```bash
# Copy the example environment file
cp env.example .env.local

# Edit the environment variables
nano .env.local
```

**Required Environment Variables:**

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:password@localhost:5432/green_quote_solar

# Next.js Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# NextAuth Configuration
NEXTAUTH_SECRET=your-super-secret-jwt-secret-key-change-this-in-production
NEXTAUTH_URL=http://localhost:3000
```

**Optional: Enhanced Database Configuration (for production)**

```env
# With connection pooling parameters
DATABASE_URL=postgresql://postgres:password@localhost:5432/green_quote_solar?connection_limit=10&pool_timeout=20&connect_timeout=60
```

### 4. Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Run database migrations
pnpm db:migrate

# Seed the database with sample data
pnpm db:seed
```

### 5. Start the Development Server

```bash
# Start the application
pnpm dev

# Or start with debug logging
pnpm dev:debug
```

The application will be available at [http://localhost:3000](http://localhost:3000)

## 🐳 Docker Setup - Postgres DB

### Development with Docker

```bash
# Start development database
pnpm docker:dev

# Run your Next.js app locally (in another terminal)
# Note: Make sure .env has DATABASE_URL pointing to localhost:5432
pnpm dev

# Initialize and seed the database (first time)
pnpm db:generate && pnpm db:migrate && pnpm db:seed

# Stop development environment
pnpm docker:dev:down
```

**Important**: For local development, ensure your `.env` file has:

- `DATABASE_URL=postgresql://postgres:password@localhost:5432/green_quote_solar`
- `POSTGRES_HOST=localhost`

**Development Environment Features:**

- PostgreSQL database with health checks
- pgAdmin for database management (http://localhost:8080)
- Environment variable support
- Local Next.js development with hot reload

### Production with Docker

For production deployment, use the production Docker Compose setup:

```bash
# OPTION 1: Automated setup (recommended)
./setup-production.sh

# OPTION 2: Manual setup
cp env.example .env
# Edit .env with your values, then continue with deployment steps

# PRODUCTION DEPLOYMENT (Step-by-step approach)
# Step 1: Start PostgreSQL database
docker compose up --build db

# Step 2: Initialize and seed the database (run in new terminal)
docker compose --profile init run --rm db-init

# Step 3: Start the Next.js application
docker compose up --build app

# ALTERNATIVE: Start everything at once (if database already initialized)
docker compose up --build

# Stop production environment
docker compose down
```

**Production Environment Variables:**
The setup script will create a `.env` file with the following variables:

- `NEXTAUTH_SECRET`: Automatically generated secure secret
- `POSTGRES_PASSWORD`: Automatically generated secure database password
- `DATABASE_URL`: Production database connection string (auto-updated with new password)
- `NEXTAUTH_URL`: Production application URL
- `LOG_LEVEL`: Logging level (default: info)
- `POSTGRES_DB`: Database name (default: green_quote_solar)
- `POSTGRES_USER`: Database user (default: postgres)

**Database Initialization:**
The database initialization process includes:

- Running Prisma migrations to create tables
- Seeding with initial data:
  - Admin user: `admin@test.com` / `admin123`
  - Test user: `user@test.com` / `user123`
  - Sample solar quote for demonstration

**Manual Production Setup:**
If you prefer to set up manually:

```bash
# Copy environment template
cp env.example .env

# Generate secure secrets
NEXTAUTH_SECRET=$(openssl rand -base64 32)
POSTGRES_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)

# Update .env with generated values
sed -i "s/NEXTAUTH_SECRET=.*/NEXTAUTH_SECRET=$NEXTAUTH_SECRET/" .env
sed -i "s/POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=$POSTGRES_PASSWORD/" .env
sed -i "s|postgresql://postgres:.*@|postgresql://postgres:$POSTGRES_PASSWORD@|" .env

# Review and update other values as needed
nano .env

# Start production environment
docker compose up --build
```

## 🧪 Testing

### Run All Tests

```bash
# Run all test suites
pnpm test

# Run tests once (CI mode)
pnpm test:run
```

### Run Specific Test Suites

```bash
# Unit tests only
pnpm test:unit

# Integration tests only
pnpm test:integration

# Security tests only
pnpm test:security

# Performance tests only
pnpm test:performance

# Test coverage report
pnpm test:coverage
```

### Test with UI

```bash
# Open Vitest UI for interactive testing
pnpm test:ui
```

### Test Statistics

- **Total Tests**: 51 tests
- **Unit Tests**: 38 tests (pricing logic, calculations)
- **Integration Tests**: 13 tests (API endpoints, database)
- **Coverage**: Critical business logic and edge cases

## 🔧 Development Commands

### Code Quality

```bash
# Lint code
pnpm lint

# Format code
pnpm format

# Check formatting
pnpm format:check

# Type check
pnpm type-check

# Run all quality checks
pnpm validate
```

### Database Management

```bash
# Generate Prisma client
pnpm db:generate

# Create new migration
pnpm db:migrate

# Reset database
pnpm db:reset

# Seed database
pnpm db:seed
```

### Build & Deploy

```bash
# Build for production
pnpm build

# Start production server
pnpm start
```

## 🏗️ Architecture & Design Decisions

### Technology Stack

#### **Frontend & Backend**

- **Next.js 15** with App Router for full-stack capabilities
- **TypeScript** for type safety and developer experience
- **React 19** with modern hooks and patterns
- **Tailwind CSS** for utility-first styling
- **shadcn/ui** for pre-built, accessible components

#### **Database & ORM**

- **PostgreSQL** for ACID compliance and relational data
- **Prisma** for type-safe database access and migrations
- **Basic connection reuse** via singleton pattern (connection pooling recommended for production)

#### **Authentication & Security**

- **Next-Auth (Auth.js)** for secure authentication
- **JWT-based sessions** for stateless authentication
- **bcryptjs** for password hashing
- **Zod** for input validation and type safety

#### **UI Components**

- **shadcn/ui** for pre-built, accessible components
- **Radix UI** primitives for accessibility
- **Lucide React** for consistent iconography
- **Sonner** for toast notifications

#### **Testing & Quality**

- **Vitest** for fast unit and integration testing
- **Testing Library** for component testing
- **ESLint** with TypeScript rules for code quality
- **Prettier** for code formatting

### Key Design Decisions

#### **1. Monorepo Architecture**

**Decision**: Single Next.js application with API routes
**Rationale**:

- Simplified deployment and development
- Shared types between frontend and backend
- Reduced infrastructure complexity
- Faster development iteration

**Trade-offs**:

- ✅ **Gained**: Simpler ops, shared code, faster development
- ❌ **Lost**: Independent scaling of services

#### **2. TypeScript Throughout**

**Decision**: Full TypeScript coverage with strict mode
**Rationale**:

- Type safety prevents runtime errors
- Better IDE support and developer experience
- Self-documenting code with interfaces
- Refactoring confidence for large codebases

**Trade-offs**:

- ✅ **Gained**: Reduced bugs, better maintainability
- ❌ **Lost**: Initial development overhead

#### **3. PostgreSQL with Prisma**

**Decision**: Relational database with ORM
**Rationale**:

- ACID compliance for financial calculations
- Type-safe database access
- Migration system for schema evolution
- Mature ecosystem and tooling

**Trade-offs**:

- ✅ **Gained**: Data integrity, type safety, complex queries
- ❌ **Lost**: NoSQL flexibility for simple use cases

#### **4. Component Library Approach**

**Decision**: shadcn/ui with Tailwind CSS
**Rationale**:

- Rapid development with pre-built components
- Consistent design system
- Accessibility built-in with Radix UI
- Highly customizable with CSS variables

**Trade-offs**:

- ✅ **Gained**: Fast development, consistent UI, accessibility
- ❌ **Lost**: Complete design control, potential bundle size

### Business Logic Architecture

#### **Pricing Engine**

The application features a sophisticated pricing engine that:

- Calculates system size based on monthly consumption (1kW ≈ 120 kWh/month)
- Determines risk bands (A/B/C) based on consumption and system size
- Generates financing offers for 5, 10, and 15-year terms
- Handles edge cases like zero down payments and excessive down payments

#### **Risk Assessment**

- **Risk Band A**: ≥400 kWh/month AND ≤6kW system (6.9% APR)
- **Risk Band B**: ≥250 kWh/month OR system >6kW (8.9% APR)
- **Risk Band C**: <250 kWh/month (11.9% APR)

#### **Data Model**

```sql
User (id, fullName, email, passwordHash, isAdmin, createdAt)
Quote (id, userId, fullName, email, address, monthlyConsumptionKwh,
       systemSizeKw, downPayment, systemPrice, principalUsed,
       riskBand, offers, createdAt)
```

### Security Considerations

#### **Authentication & Authorization**

- JWT-based sessions with Next-Auth
- Role-based access control (USER/ADMIN)
- Password hashing with bcryptjs
- CSRF protection built-in

#### **Input Validation**

- Zod schemas for all API inputs
- SQL injection prevention through Prisma
- XSS protection with React's built-in escaping
- Type-safe validation throughout

#### **Security Headers**

- Content Security Policy
- HTTPS enforcement
- Secure session management

## 📁 Project Structure

```
green-quote-solar/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication pages
│   ├── (dashboard)/       # Protected dashboard pages
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # shadcn/ui base components
│   ├── auth/             # Authentication components
│   ├── quotes/           # Quote management components
│   └── admin/            # Admin-specific components
├── lib/                  # Shared utilities and services
│   ├── auth/             # Authentication configuration
│   ├── services/         # Business logic (pricing)
│   ├── validations/      # Zod schemas
│   └── utils/            # Utility functions
├── prisma/               # Database schema and migrations
├── test/                 # Test files
│   ├── unit/             # Unit tests
│   ├── integration/      # Integration tests
│   └── security/         # Security tests
└── .github/workflows/    # CI/CD configuration
```

## 🚀 Deployment

### Production Build

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Docker Production

```bash
# Build and run with Docker Compose
pnpm docker:prod
```

### Environment Variables for Production

Ensure the following environment variables are set:

- `DATABASE_URL`: Production PostgreSQL connection string (with connection pooling parameters)
- `NEXTAUTH_SECRET`: Strong secret for JWT signing
- `NEXTAUTH_URL`: Production URL
- `NODE_ENV`: Set to "production"

**Production Database URL Example:**

```env
DATABASE_URL=postgresql://user:password@host:5432/database?connection_limit=20&pool_timeout=20&connect_timeout=60
```

**For high-traffic production environments, consider:**

- **PgBouncer** for connection pooling
- **Prisma Accelerate** for managed connection pooling
- **Database read replicas** for query distribution

## 🤝 Contributing

### Development Workflow

1. Create a feature branch from `main`
2. Make your changes with proper TypeScript types
3. Run tests: `pnpm validate`
4. Commit with conventional commit messages
5. Create a pull request

### Code Quality Standards

- All code must be TypeScript
- Follow ESLint and Prettier configurations
- Write tests for new features
- Use conventional commit messages
- Ensure all tests pass before merging

## 📊 Performance

### Current Benchmarks

- **Build Time**: ~2-3 minutes
- **Test Suite**: ~15-20 minutes
- **Bundle Size**: ~500KB (gzipped)
- **Database Queries**: <100ms average
- **Connection Management**: Basic singleton pattern (no explicit pooling)

### Performance Considerations

- **Current State**: Uses singleton PrismaClient pattern for connection reuse
- **Limitations**: No explicit connection pooling implemented
- **Production Impact**: May experience connection bottlenecks under high load
- **Recommendation**: Implement connection pooling for production deployments

### Optimization Strategies

- Server-side rendering for SEO
- Automatic code splitting
- Image optimization
- Database query optimization
- **Connection pooling** (recommended for production - see Database Configuration section)

## 🔍 Monitoring & Debugging

### Logging

- Structured logging with Pino
- Environment-based log levels
- Error tracking and context
- Security event logging

### Health Checks

- `/api/health` endpoint for monitoring
- Database connectivity checks
- Service availability monitoring
