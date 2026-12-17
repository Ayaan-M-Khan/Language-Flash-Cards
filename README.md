# Language Flash Cards

A study app for turning vocabulary lists into flashcard decks and reviewing them on a spaced-repetition schedule. It includes deck editing, progress tracking, and optional account features.

[Source release v0.1.1](https://github.com/Ayaan-M-Khan/Language-Flash-Cards/releases/tag/v0.1.1) · [Package metadata](package.json)

## Run locally

Use a current Node.js LTS release.

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. Create or import a deck to begin reviewing. `GEMINI_API_KEY` is used by the AI generation and speech routes. See [.env.example](.env.example) for configuration.

Run `npm run build` to create the production build.

Run `npm run lint` to check the app and its Firebase rules with ESLint.
