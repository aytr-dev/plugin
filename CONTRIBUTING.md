# Contributing to Aytr Studio

Thank you for your interest in contributing to Aytr Studio! This document provides guidelines and instructions for contributing.

## Getting Started

### Prerequisites

- Node.js 20+ and npm
- VS Code or Cursor
- Git

### Development Setup

1. **Fork the repository**
   ```bash
   git clone https://github.com/aytr-dev/aytr-studio.git
   cd aytr-studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Build the extension**
   ```bash
   npm run compile
   ```

4. **Open in VS Code**
   ```bash
   code .
   ```

5. **Press F5** to launch a new Extension Development Host window

## Development Workflow

1. Create a feature branch from `main`
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. Make your changes following the coding standards in `.cursorrules`

3. Test your changes thoroughly

4. Commit with clear messages
   ```bash
   git commit -m "feat: add new component type"
   ```

5. Push and create a Pull Request

## Coding Standards

- Follow the guidelines in `.cursorrules`
- Use TypeScript strict mode
- Write self-documenting code
- Add JSDoc comments for public APIs
- Follow the existing code style

## Component Development

When adding new components:

1. Create component in `packages/aytr-standard-ui/runtime/`
2. Add design-time metadata in `packages/aytr-standard-ui/design/`
3. Update `manifest.json` with component metadata
4. Test in the designer
5. Update documentation

## Pull Request Process

1. Ensure all tests pass
2. Update documentation if needed
3. Add changelog entry
4. Request review from maintainers
5. Address feedback promptly

## Code of Conduct

Be respectful, inclusive, and professional in all interactions.

## Questions?

Open an issue or start a discussion on GitHub.

---

**Thank you for contributing to Aytr Studio!** 🎉
