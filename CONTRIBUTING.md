# Contributing to Feedo

Thank you for your interest in contributing to Feedo!

## Development Setup

See README.md for initial setup instructions.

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

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit PR with description

## Testing

```bash
pnpm test         # Run tests
pnpm typecheck    # Type checking
```

## Questions

Open a discussion or issue on GitHub.

