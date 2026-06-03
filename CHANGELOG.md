# Changelog

## 2026-06-03

### Merge six-question AI diagnosis demo into master

- Merged branch: `feature/v1.1-tool-flow` -> `master`
- Merge commit: `19be12f`
- Feature commit: `519addf`

### Summary

- Reduced the page to a six-question core mode for classroom demo use.
- Added local backend `server.js` with `POST /api/diagnose`.
- Added OpenAI-compatible AI calling path for DeepSeek.
- Added `.env.example` for local runtime configuration.
- Added `package.json` and `package-lock.json` for local server startup.
- Kept rule fallback when AI does not return successfully.
- Frontend now distinguishes AI success from rule fallback.
- Backend now validates incomplete input and returns `INPUT_TOO_SHORT`.
- Backend now returns `INVALID_JSON` for malformed JSON requests.
- Reworked prompt and user-content assembly to avoid garbled input reaching the model.
- Frontend now resets stale diagnosis state when input is invalid.

### Files

- `index.html`
- `server.js`
- `package.json`
- `package-lock.json`
- `.env.example`
- `.gitignore`

### Runtime

- Put a local `.env` file in the repo root.
- Run `npm install`.
- Run `npm start`.
- Open `http://localhost:3000/`.

### Verification

- Normal six-question input returns AI diagnosis.
- Incomplete input returns validation error without calling AI.
- Invalid JSON returns a JSON error response.
- AI failure falls back to rule-based diagnosis with explicit frontend notice.
