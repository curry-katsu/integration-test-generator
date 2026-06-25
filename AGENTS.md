# AGENTS.md

This repository is a GUI for assisting in the creation of integration test cases, designed with AI-driven development in mind. AI agents should read this file and `docs/application-spec.md` before starting any work.

## Project Overview

- App name: Integration Test Generator
- Purpose: Generate integration test cases from a factor analysis table, and assist in creating expected results and exporting them
- Stack: React Router v7, React 19, TypeScript, Vite, Tailwind CSS v4, Zustand
- Runtime: Client-side app with `ssr: false` in `react-router.config.ts`
- Persistence: Stored in browser localStorage via Zustand persist
- AI integration: Calls Claude, OpenAI, and Gemini APIs directly from the browser

## Main Commands

```sh
npm run dev
npm run build
npm run lint
npm run format:check
npm run test:run
npm run typecheck
npm run check
npm run start
```

- Use `npm run dev` to start the development server.
- Use `npm run lint` for static analysis.
- Use `npm run format` to format code; `npm run format:check` to check formatting.
- Use `npm run test:run` for GUI component tests. Use `npm run test` for watch mode.
- Use `npm run typecheck` for type checking. React Router type generation is included.
- Use `npm run build` to verify the production build.
- Use `npm run check` to run all checks at once.

## Directory Structure

- `app/routes/home.tsx`: Main screen layout
- `app/components/`: UI components
- `app/store/`: Zustand stores
- `app/lib/`: Test generation, AI calls, export logic
- `app/types/`: Domain type definitions
- `app/styles.css`: Tailwind CSS entry point
- `docs/application-spec.md`: Application specification

## Development Rules

- When changes involve spec modifications, also update `docs/application-spec.md`.
- When adding features, always add or update GUI component tests and run `npm run test:run`.
- Match the UI to the existing dense, business-tool aesthetic. Do not add flashy landing-page decorations.
- Use the existing Zustand stores for state management; do not introduce new state management solutions unless necessary.
- Centralize domain types in `app/types/index.ts`.
- Keep test case generation logic contained in `app/lib/generators.ts`.
- Keep AI provider integration contained in `app/lib/ai.ts`.
- When adding export formats, update both `app/lib/exporters.ts` and `ExportMenu`.
- Consider data migration impact for existing users when changing localStorage keys.

## Current Spec Caveats

- `pairwise` and `orthogonal` are selectable in the UI but currently fall back to all-combinations generation.
- The `ExclusionRule` type exists, but there is no UI yet for editing exclusion conditions.
- API keys are stored in browser localStorage. This is not a server-side secret configuration.
- Claude calls use browser-direct-access headers.
- Test case IDs are assigned in generation order using the `TC-001` format.

## Quality Checks

After changes, run the following according to the scope of impact.

`npm run test:run` is required for any change that includes a feature addition.

```sh
npm run typecheck
npm run lint
npm run test:run
npm run format:check
npm run build
```

GitHub Actions runs `npm run lint` via `.github/workflows/lint.yml` on pull request creation and updates.

When the UI has been changed, verify the following in a browser:

- Can add, edit, and delete factors
- Can add, edit, and delete levels
- Can generate test cases
- Can edit expected results and notes
- Can toggle the enabled/disabled checkbox
- Can copy or download JSON, CSV, Markdown, and AI-prompt exports
- AI settings panel open/close, provider selection, model selection, and API key input are not broken

## Implementation Notes

- Do not revert uncommitted changes, as they may be in-progress user work.
- Avoid adding large dependencies; check whether existing ones can solve the problem first.
- When changing generation logic, verify handling of empty factors, empty levels, large combinations, and disabled test cases.
- AI response JSON parsing is fragile; do not break the error display and recovery flow.
- Maintain the current behavior of exporting only enabled test cases.
