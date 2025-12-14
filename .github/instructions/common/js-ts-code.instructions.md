---
applyTo: '**/*.{js,ts,jsx,tsx}'
description: 'Coding guidelines for Javascript and Typescript files in the Digitrad platform'
---

## Code comments

Always use JSDoc comments for all constants, variables, functions, classes, and methods:

- Always use English in code comments!
- Describe the purpose of the function or class (be concise but long enough to be useful and cover gotchas and intended use cases).
- Use `@param` for all parameters and `@returns` for return values. In TypeScript, omit type annotations in JSDoc as they're redundant; in JavaScript, include them.
- Use the `@throws` tag for all exceptions that can be thrown. Use the `@example` tag for examples of how to use the function or class.
- Use the `@deprecated` tag for deprecated functions or classes.
- For constants and variables that are important (e.g., exported, global, or used in multiple places), add a concise comment explaining their purpose. However, do not add comments to trivial or self-explanatory constants and variables.

## Naming conventions

- Use `camelCase` for variable and function names.
- Use `SNAKE_CASE` for real constants (static values).
- Prefer real English words or clear abbreviations in names.
- Use all-lowercase, hyphen-separated filenames (e.g. `my-file.js`).

## General coding practices

- Always use strict equality (`===` and `!==`).
- Avoid using `var`; use `let` and `const`.
- Prefer `const` by default; use `let` only when reassignment is needed.
- Avoid polluting the global scope.
- Use arrow functions unless a named function is required for clarity or `this` binding.
- Strive for strict typing and avoid `any` unless absolutely necessary.
- Keep functions small and focused; avoid large, monolithic functions.
- Write pure functions where possible (no side effects).
- Avoid magic numbers and strings; use named constants.

## Dependency management

- Prefer writing custom code over adding dependencies, unless the dependency is well-maintained, tree-shakable (for frontend code), and truly needed.
- Prefer native APIs (e.g. `fetch`, `Promise`) over heavy libraries unless justified or already in use.

## Setting up new projects

- Use Prettier for code formatting; do not override the shared config unless necessary.
- Use ESLint for linting and follow the repository's config.
- Add a `tsconfig.json` or `jsconfig.json` and use TypeScript in new codebases when possible.

Get the config for new repos from the Docs repository.
