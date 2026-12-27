# Travel Chacha

> **Plan more. Spend less. Explore together.**

Travel Chacha is a travel planning platform built around a simple idea: travelling should not feel out of reach just because you're a student or young traveller on a tight budget.

The platform is designed to help school and college students, young people, and budget-conscious travellers discover places, plan affordable trips, and learn from people who know the destination. It also brings travellers and local people together, so useful local knowledge and guidance can come directly from the people who live there.

## What makes Travel Chacha different?

### 1. Budget-first travel planning for young travellers

Travel Chacha puts affordability at the centre of trip planning. It aims to help students and young travellers plan trips that fit realistic budgets, rather than pushing expensive, one-size-fits-all itineraries.

- Plan trips around a budget.
- Discover destinations and travel options that fit the available spend.
- Organise itineraries and keep track of trip expenses.
- Make travel planning more accessible to students and young people.

### 2. A destination-based travel community

Think of a community space inspired by Reddit, organised around travel destinations and experiences. Travellers can join conversations about places they are visiting or have already explored.

- Ask questions before visiting a destination.
- Share first-hand experiences, itineraries, tips, and recommendations.
- Post useful local information, travel updates, and relevant news.
- Learn from people who have already made the trip.
- Connect with other travellers who are planning to visit the same place.

The goal is to make destination knowledge community-powered and useful, not just another collection of generic travel articles.

### 3. Connect with local people and guides

People who live in a destination often know things that generic travel guides miss. Travel Chacha aims to help travellers connect with local people who are willing to offer guidance or travel-related assistance.

- Discover and connect with people from the destination.
- Get practical local guidance and recommendations.
- Help local individuals who want to offer guiding or other travel assistance connect with visitors.
- Create opportunities for more authentic, locally informed travel experiences.

Any paid guiding, bookings, or service arrangements should be agreed directly and transparently between the people involved. Local contributors and services should be verified before relying on them.

## Platform Features

The codebase currently includes or supports the following areas:

- **Destination discovery** – Explore travel destinations and destination-related information.
- **Trip planning** – Generate and manage itineraries using the project's travel dataset and planning workflows.
- **AI travel assistance** – Get conversational help through the Travel Chacha chat experience.
- **Expense tracking** – Keep trip costs organised while planning and travelling.
- **Booking comparison** – Compare available booking options as part of trip planning.
- **Travel community** – Connect with other travellers, view profiles, follow users, and participate in community features.
- **Traveller check-ins** – Share traveller status through the check-in features.
- **Authentication** – Account registration and sign-in flows, including email/OTP-based verification.
- **Admin tools** – Administrative functionality for managing parts of the platform.

The budget-first student travel experience, destination-led community, and local guide connection are the product's central direction. Not every part of that vision should be assumed to be fully implemented or production-ready yet.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite 6 |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express 4, TypeScript |
| Database | MongoDB, Mongoose |
| Routing | React Router |
| Other integrations | JWT authentication, email delivery, AI service integrations, Cloudinary |

## Repository Structure

```text
travel-chacha/
├── frontend/              # React + TypeScript application
│   ├── src/
│   ├── public/
│   └── package.json
├── backend/
│   └── backend/            # Express + TypeScript API
│       ├── src/
│       ├── package.json
│       └── .env.example
├── dataset/                # Travel and destination datasets
└── README.md
```

## Getting Started

### Prerequisites

- Node.js (use a current LTS release)
- npm
- A MongoDB database (local MongoDB or MongoDB Atlas)
- API credentials for the external services enabled in your environment

### 1. Clone the repository

```bash
git clone https://github.com/Shivrkc/travel-chacha.git
cd travel-chacha
```

### 2. Configure the backend

```bash
cd backend/backend
npm install
```

Create a local `.env` file using the example:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

Set the values for your environment in `.env`:

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `GEMINI_API_KEY` | API key for the configured Gemini integration |
| `PORT` | Backend port (defaults to `4000`) |
| `CORS_ORIGIN` | Comma-separated allowed frontend origins |

Do not commit your real `.env` file, API keys, database credentials, or JWT secrets.

Start the backend in development mode:

```bash
npm run dev
```

The API starts on `http://localhost:4000` by default.

### 3. Configure the frontend

Open a second terminal from the repository root:

```bash
cd frontend
npm install
```

Create the frontend environment file:

**Windows (PowerShell):**
```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**
```bash
cp .env.example .env
```

Set `VITE_API_URL` to the backend URL. For local development, the default is:

```env
VITE_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

Vite will print the local development URL in the terminal (normally `http://localhost:5173`).

## Useful Commands

### Frontend

Run these from `frontend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the frontend for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run the TypeScript type-check |

### Backend

Run these from `backend/backend/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API in watch mode |
| `npm run build` | Compile the TypeScript backend |
| `npm start` | Start the compiled backend |
| `npm run lint` | Run the TypeScript type-check |
| `npm run seed` | Run the database seed script |
| `npm run seed:knowledge` | Seed destination knowledge data |
| `npm run verify:knowledge` | Verify destination knowledge data |

## Environment & Security

- Keep secrets in local environment files and never commit them.
- Use strong, unique values for `JWT_SECRET`.
- Restrict `CORS_ORIGIN` to the frontend origins you actually use.
- Use a database account with only the permissions the application needs.
- Rotate any credential that may have been exposed in a commit, and remember that changing a file does not remove an old secret from Git history.

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a focused branch for your change.
3. Make the change and run the relevant frontend or backend checks.
4. Open a pull request with a clear explanation of the problem and solution.

For larger changes, open an issue first so the approach can be discussed before implementation.

## Project Status

Travel Chacha is under active development. Features, APIs, and setup requirements may change as the project evolves.

---

**Travel should be accessible, local knowledge should be shared, and every traveller should have a place to ask.**
