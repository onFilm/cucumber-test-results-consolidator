# Contributing

We love pull requests! Here's a quick guide:

## Workflow

1. Fork the repo and create your branch from `main`.
2. Ensure you have Node >= 18 installed.
3. Run `npm install` to install dependencies.
4. Make your changes in small, incremental commits (following our principles in `skill.md`).
5. Ensure all tests pass: `npm run test`.
6. Ensure linting passes: `npm run lint`.
7. Push your branch and submit a PR.

## Development Setup

The project uses:
- **TypeScript**
- **Jest** for testing
- **tsup** for ultra-fast bundling
- **ESLint/Prettier** for code quality

```bash
npm run build
node dist/cli/index.mjs --help
```
