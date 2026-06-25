# CLAUDE.md

Guidelines for using Claude as a development agent in this project. Start by reading `AGENTS.md` and `docs/application-spec.md` to understand the current implementation and specifications.

## General Principles

- Share status concisely in English.
- Preserve the structure of existing implementation; avoid unnecessary abstraction or large-scale refactoring.
- Do not revert existing changes that the user has not explicitly asked to undo.
- When making spec-related changes, update `docs/application-spec.md` at the same time.
- After implementation, run `npm run check` and `npm run build` where possible.

## Tech Stack

- React 19
- React Router v7
- TypeScript
- Vite
- Tailwind CSS v4
- Zustand
- lucide-react

## Key Files

- `app/routes/home.tsx`: Top-level two-pane layout
- `app/components/FactorEditor.tsx`: Factor analysis table
- `app/components/GenerationPanel.tsx`: Generation method selector and generate button
- `app/components/AIPanel.tsx`: AI provider settings and expected-result generation
- `app/components/TestCaseList.tsx`: Test case list
- `app/components/ExportMenu.tsx`: Export actions
- `app/store/project.ts`: Project state
- `app/store/settings.ts`: AI settings state
- `app/lib/generators.ts`: Test case generation logic
- `app/lib/ai.ts`: AI API calls
- `app/lib/exporters.ts`: JSON, CSV, Markdown, and AI-prompt export
- `app/types/index.ts`: Domain types

## Implementation Notes

- The app runs with `ssr: false`, so browser APIs are always available.
- Project state is persisted to localStorage under `itg-project-v1`; AI settings under `itg-settings-v1`.
- Generation targets combinations of factors and levels. The only fully implemented method is all-combinations.
- `pairwise` and `orthogonal` appear as "coming soon" in the UI and fall back to all-combinations internally.
- Export targets only enabled test cases.
- AI expected-result generation targets only enabled test cases with an empty expected result.
- GUI component tests run with Vitest + Testing Library + jsdom.

## Notes on Claude Usage

- AI API keys are stored in the browser, so any security-related text changes must not contradict that reality.
- All Claude API calls are centralized in `callClaude` in `app/lib/ai.ts`.
- Changing the prompt affects response parsing for OpenAI and Gemini as well as Claude; verify the expected format in `parseResponse`.
- To update the AI model list, modify `AI_PROVIDER_CONFIG` in `app/types/index.ts`.

## Recommended Workflow

1. Run `git status --short` to check the working tree.
2. Read the relevant files.
3. Decide on a change approach and implement it with minimal scope.
4. Update `docs/application-spec.md` if needed.
5. Run `npm run check` and `npm run build`.
6. If there are UI changes, verify the main flows in a browser.

## What to Include in Completion Reports

- Files changed
- What was implemented or documented
- Verification commands run
- Any verification that could not be performed, and why
