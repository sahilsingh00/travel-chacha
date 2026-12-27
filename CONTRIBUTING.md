# Contributing to Travel Chacha

Thanks for considering a contribution. Travel Chacha aims to make travel more accessible to students and young travellers through budget-aware planning, destination communities, and connections with local people.

## Before you start

- Check existing issues and pull requests to avoid duplicate work.
- For a substantial feature, open an issue first to discuss the approach.
- Keep changes focused. Avoid combining unrelated refactors with feature work.
- Never include API keys, database credentials, JWT secrets, personal data, or local `.env` files.

## Development setup

Follow the setup instructions in the [README](README.md). The frontend and backend are separate npm projects:

- Frontend: `frontend/`
- Backend: `backend/backend/`

## Before opening a pull request

Run the relevant checks:

```bash
# Frontend
cd frontend
npm ci
npm run build

# Backend (from the repository root)
cd ../backend/backend
npm ci
npm run lint
npm run build
```

If a check cannot be run, mention that clearly in the pull request and explain why. Also describe any manual testing performed.

## Pull request expectations

A useful pull request should:

1. Explain the problem and the proposed change.
2. Link the related issue when one exists.
3. Include screenshots for visible UI changes.
4. Describe API or environment-variable changes.
5. Call out security implications and known limitations.
6. Update documentation when setup or behaviour changes.

## Project principles

- Keep affordability and the needs of student and young travellers in mind.
- Make destination communities useful, respectful, and focused on first-hand information.
- Treat local guides and helpers with transparency; do not imply that unverified providers are vetted.
- Protect user accounts, private conversations, and location-related information.
- Prefer clear, maintainable solutions over unnecessary complexity.

By contributing, you agree that your contributions may be distributed under the repository's applicable license. If no license is present, please clarify licensing with the maintainers before contributing code intended for redistribution.
