# Green Quote Solar - Development Setup

## 🚀 Recommended Development Workflow

### **Development Setup (Recommended)**
Run only database services in Docker, Next.js locally for best developer experience:

```bash
# 1. Start database services
pnpm run docker:dev

# 2. Run database migrations and seed
pnpm run db:migrate
pnpm run db:seed

# 3. Start Next.js development server locally
pnpm run dev
```

**Benefits:**
- ⚡ Fast hot reload
- 🐛 Easy debugging
- 📦 Isolated database services
- 🔄 Quick restart cycles

### **Production Testing**
Test the full containerized setup:

```bash
# Build and run everything in Docker
pnpm run docker:prod
```

## 📋 Available Commands

### Development
```bash
pnpm run docker:dev          # Start DB services only
pnpm run docker:dev:down     # Stop DB services
pnpm run dev                 # Start Next.js locally
```

### Database
```bash
pnpm run db:migrate          # Run migrations
pnpm run db:seed             # Seed database
pnpm run db:generate         # Generate Prisma client
pnpm run db:reset            # Reset database
```

### Production
```bash
pnpm run docker:prod         # Full containerized setup
pnpm run docker:prod:down    # Stop all containers
```

## 🔗 Service URLs

- **Next.js App**: http://localhost:3000
- **PostgreSQL**: localhost:5432
- **pgAdmin**: http://localhost:8080 (admin@admin.com / admin)

## 🗂️ File Structure

- `docker-compose.dev.yml` - Development services only
- `docker-compose.yml` - Production full setup
- `Dockerfile` - Production container build
- `prisma/` - Database schema and migrations

## 🔧 Environment Variables

Create `.env.local` for local development:
```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/green_quote_solar"
NODE_ENV=development
```

## 🎯 Why This Approach?

**Development**: Services in Docker + App locally = Fast iteration
**Production**: Everything containerized = Consistent deployment

This gives you the best developer experience while maintaining production consistency.
