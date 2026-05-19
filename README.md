# SmartLeads Protocol

A high-performance intelligence dashboard for modern sales teams, powered by the MERN stack with AI scoring capabilities.

## Core Pillars

- **Intelligence Database**: Centralized tracking for high-value leads with strict RBAC (Admin/Sales).
- **AI Scoring**: Automated lead prioritization using neural intent signals (Google Gemini API).
- **Audit Logging**: Comprehensive activity journals for every record exfiltration and modification.
- **Adaptive UI**: High-fidelity interface with Dark Mode support, motion-optimized transitions, and responsive fluidity.

## Technology Nexus

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Motion, TanStack Query.
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT Auth.
- **Intelligence**: Google Gemini AI Integration.
- **Infrastructure**: Dockerized architecture for seamless deployment.

## Deployment Protocol

### Local Induction

1. Clone the repository into your local terminal.
2. Initialize environment variables:
   ```bash
   cp .env.example .env
   ```
3. Populate `.env` with your secure credentials.
4. Execute induction:
   ```bash
   npm install
   npm run dev
   ```

### Docker Induction

Ensure Docker and Docker Compose are initialized on your hardware:
```bash
docker-compose up --build
```

## Security & Access Control

- **Admin**: Full authority over lead lifecycle and database exfiltration.
- **Sales**: Authority limited to own intelligence records; read-only access to global signals where permitted.
- **Transit**: All data is validated via Zod schemas and secured via JWT.

## API Specification

Refer to `API.md` for full interface definitions.
