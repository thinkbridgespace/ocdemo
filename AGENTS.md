# Agents

This file documents conventions and instructions for AI coding agents working on this project.

## Project Overview

- **Stack:** Node.js / TypeScript
- **Package manager:** npm (default; update if changed)

## Commands

- `npm run dev` — Start development server
- `npm run build` — Build for production
- `npm run lint` — Run linter
- `npm run typecheck` — Run TypeScript type checking
- `npm test` — Run tests

## Code Conventions

### General

- Use TypeScript strict mode; avoid `any` where possible.
- Use `const` over `let`; never use `var`.
- Write pure functions where possible; avoid side effects.
- No `console.log` in committed code — use the project's logger if available.

### Naming

- **Files & directories:** `kebab-case` (e.g., `user-service.ts`, `api-routes/`)
- **Classes, types, interfaces:** `PascalCase`
- **Functions, variables, methods:** `camelCase`
- **Constants (true constants):** `UPPER_SNAKE_CASE`
- **Private class members:** prefix with `_`

### Imports

- Use ES module imports (`import` / `export`).
- Order: external libraries → internal modules → relative imports.
- Prefer named exports over default exports.

### Formatting & Linting

- Formatting is enforced by Prettier.
- Linting is enforced by ESLint.
- Run `npm run lint` before committing.

## Architecture

- Prefer flat folder structures over deep nesting.
- Co-locate related code (tests, styles, components) when reasonable.
