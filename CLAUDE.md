# Language Flash Cards

A spaced-repetition flashcard app: Next.js, React and TypeScript, with optional Firebase accounts and Gemini features.

## Commands

Run from the root unless noted. These worked when this file was written, except where it says "not run" or "fails".

| What | Command | Notes |
|---|---|---|
| Install | `npm install --no-package-lock` | `npm ci` fails; see below |
| Run | `npm run dev` | `http://localhost:3000` |
| Tests | `npx tsx --test lib/*.test.ts` | There is no `test` script, and `tsx` is downloaded |
| Lint | `npm run lint` | Fails today; see below |
| Build | `npm run build` |  |

## Where things are

| Path | What it is |
|---|---|
| `app/page.tsx` | The main page |
| `app/api/` | Gemini routes for making decks and speech |
| `components/` | Study, deck and import screens |
| `lib/srs.ts` | The review schedule |
| `lib/firestore-sync.ts`, `lib/sync-merge.ts` | Cloud sync and merging |
| `firestore.rules`, `security_spec.md` | Database access rules and what they must guarantee |

## Rules

- `npm ci`, which the README gives, fails because `package-lock.json` lacks other platforms' optional packages. Fix the lock file in a change of its own.
- Lint reports one existing error, setState inside an effect. Don't add more.
- Run the tests after any change in `lib/`.
- Read `security_spec.md` before changing `firestore.rules`. Deploying rules changes the live database, so ask first.
- Studying must keep working without an account or `GEMINI_API_KEY`. Only the AI routes need the key.
- Next may rewrite `next-env.d.ts` and `tsconfig.json` when it runs. Leave those out of unrelated commits.
- The version is in `package.json`, and the README links to that release. Change both together, and only for a release.
