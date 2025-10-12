# Contributing to Feedo

Thank you for your interest in contributing to Feedo!

## Getting Started

### Fork and Clone

1. Fork the repository on GitHub by clicking the "Fork" button
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/feedo.git
cd feedo
```

3. Add the original repository as upstream:

```bash
git remote add upstream https://github.com/yourusername/feedo.git
```

## Development Setup

See README.md for complete setup instructions.

## Code Style

We use Biome for linting and formatting:

```bash
pnpm lint         # Check for issues
pnpm format       # Format code
```

Rules:
- Use TypeScript for all new code
- Follow existing code patterns
- Write descriptive commit messages
- No console.log in production code
- External CSS only (no inline styles)
- Use Phosphor Icons (not Lucide React)

## Commit Messages

Follow Conventional Commits:

```
feat: add article export feature
fix: resolve sync conflict bug
docs: update API documentation
chore: upgrade dependencies
```

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation
- style: Formatting
- refactor: Code restructuring
- test: Tests
- chore: Maintenance

## Pull Requests

### 1. Fork and Clone

First, fork the repository on GitHub, then clone your fork:

```bash
# Fork at https://github.com/yourusername/feedo
git clone https://github.com/YOUR_USERNAME/feedo.git
cd feedo
```

### 2. Set Up Development Environment

Follow the setup instructions in the main README.md.

### 3. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
```

### 4. Make Your Changes

- Write code following our style guide
- Add tests if applicable
- Update documentation as needed

### 5. Run Tests and Linting

```bash
pnpm lint
pnpm typecheck
pnpm test
```

### 6. Commit Your Changes

Use Conventional Commits format:

```bash
git add .
git commit -m "feat: add your feature description"
```

### 7. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 8. Submit Pull Request

- Go to the original repository
- Click "New Pull Request"
- Select your fork and branch
- Fill in the PR template with details about your changes

## Testing

```bash
pnpm test         # Run tests
pnpm typecheck    # Type checking
```

## Questions

Open a discussion or issue on GitHub.

