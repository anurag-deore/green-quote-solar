# Contributing to Green Quote Solar

## 🚀 Getting Started

Thank you for your interest in contributing to Green Quote Solar! This document provides guidelines and information for contributors.

## 📋 Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose
- Git

## 🛠️ Development Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd green-quote-solar
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Setup environment**

   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start development database**

   ```bash
   pnpm docker:dev
   ```

5. **Run database migrations**

   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

6. **Start development server**
   ```bash
   pnpm dev
   ```

## 🔧 Pre-commit Hooks

This project uses Husky for Git hooks to ensure code quality:

### Pre-commit Hook

Runs automatically before each commit:

- ✅ **Lint-staged**: Lints and formats only staged files
- ✅ **Type checking**: Ensures TypeScript compilation
- ✅ **Security tests**: Runs security vulnerability tests
- ✅ **Unit tests**: Runs unit tests for core functionality

### Commit Message Hook

Enforces [Conventional Commits](https://www.conventionalcommits.org/) format:

```
<type>[optional scope]: <description>

Examples:
feat: add user authentication
fix(api): resolve quote calculation bug
docs: update README with setup instructions
test: add unit tests for pricing service
```

**Valid types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `build`: Build system changes
- `ci`: CI/CD changes
- `revert`: Revert previous commit

### Pre-push Hook

Runs before pushing to remote:

- ✅ **All tests**: Unit, integration, security, performance
- ✅ **Build verification**: Ensures application builds successfully
- ✅ **Security audit**: Checks for dependency vulnerabilities
- ⚠️ **Main branch protection**: Warns when pushing to main

### Post-merge Hook

Runs after merging/pulling:

- 📦 **Auto-install**: Installs dependencies if package.json changed
- 🗄️ **Schema sync**: Regenerates Prisma client if schema changed
- 💡 **Test reminder**: Suggests running tests on main/develop branches

## 🧪 Testing Guidelines

### Running Tests

```bash
# All tests
pnpm test:run

# Specific test suites
pnpm test:unit          # Unit tests
pnpm test:integration   # Integration tests
pnpm test:security      # Security tests
pnpm test:performance   # Performance tests

# With coverage
pnpm test:coverage

# Interactive mode
pnpm test
```

### Test Structure

- **Unit tests**: `test/unit/` - Test individual functions and components
- **Integration tests**: `test/integration/` - Test API endpoints and database interactions
- **Security tests**: `test/security/` - Test for security vulnerabilities
- **Performance tests**: `test/performance/` - Test performance characteristics

### Writing Tests

- Follow the existing test patterns
- Use descriptive test names
- Include both happy path and error scenarios
- Mock external dependencies appropriately
- Ensure tests are deterministic and isolated

## 📝 Code Style Guidelines

### TypeScript

- Use strict TypeScript configuration
- Define proper types for all functions and variables
- Avoid `any` type (use `unknown` if necessary)
- Use meaningful variable and function names

### React/Next.js

- Use functional components with hooks
- Follow React best practices
- Use proper error boundaries
- Implement proper loading states

### API Development

- Use Zod for input validation
- Implement proper error handling
- Follow RESTful conventions
- Include proper HTTP status codes
- Add comprehensive logging

### Database

- Use Prisma for all database operations
- Write proper migrations
- Include database constraints
- Use transactions for multi-step operations

## 🔒 Security Guidelines

- **Input Validation**: Always validate and sanitize user inputs
- **Authentication**: Verify user sessions on protected routes
- **Authorization**: Check user permissions for sensitive operations
- **SQL Injection**: Use Prisma's type-safe queries
- **XSS Prevention**: Sanitize output and use proper escaping
- **Secrets**: Never commit secrets to version control

## 🚀 Deployment Process

### Branch Strategy

- `main`: Production-ready code
- `develop`: Integration branch for features
- `feature/*`: Individual feature branches
- `hotfix/*`: Critical bug fixes

### Pull Request Process

1. Create feature branch from `develop`
2. Make changes with proper tests
3. Ensure all pre-commit hooks pass
4. Create pull request to `develop`
5. Code review and approval required
6. Merge to `develop`
7. Deploy to staging for testing
8. Merge to `main` for production

### Quality Gates

- ✅ All tests must pass
- ✅ Code coverage > 80%
- ✅ No security vulnerabilities
- ✅ Performance benchmarks met
- ✅ Code review approved

## 🐛 Bug Reports

When reporting bugs, please include:

- **Environment**: OS, Node.js version, browser
- **Steps to reproduce**: Clear, numbered steps
- **Expected behavior**: What should happen
- **Actual behavior**: What actually happens
- **Screenshots**: If applicable
- **Error logs**: Console errors or server logs

## 💡 Feature Requests

For new features:

- Check existing issues first
- Provide clear use case and benefits
- Include mockups or examples if helpful
- Consider backward compatibility
- Discuss implementation approach

## 📞 Getting Help

- **Documentation**: Check README and inline comments
- **Issues**: Search existing GitHub issues
- **Discussions**: Use GitHub Discussions for questions
- **Code Review**: Ask for help in pull request comments

## 🎯 Performance Guidelines

- **Bundle Size**: Keep bundle size minimal
- **Database Queries**: Optimize N+1 queries
- **Caching**: Implement appropriate caching strategies
- **Images**: Optimize images and use Next.js Image component
- **Core Web Vitals**: Monitor and optimize performance metrics

## 📊 Monitoring

- **Logging**: Use structured logging with appropriate levels
- **Metrics**: Track business and technical metrics
- **Errors**: Monitor error rates and types
- **Performance**: Track response times and throughput

---

## 🙏 Thank You

Thank you for contributing to Green Quote Solar! Your efforts help make solar energy more accessible and affordable for everyone.

For questions or clarifications, please don't hesitate to reach out through GitHub issues or discussions.
