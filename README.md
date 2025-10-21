# Zaks QR — Full (MEQR style)

Full-stack QR management app (ready for local run).
Stack:
- Backend: Node.js + Express + SQLite (Knex)
- Frontend: React + Vite + Tailwind-like CSS, Recharts

## Quick run (local)

### Backend
1. cd backend
2. npm install
3. npx knex migrate:latest --knexfile knexfile.js
4. npm run dev
   - server runs at http://localhost:4000

### Frontend
1. cd frontend
2. npm install
3. npm run dev
   - frontend runs at http://localhost:5173

Register a new user -> Login -> Create folders and QR links.
QR redirect endpoint: http://localhost:4000/r/:code

Notes:
- This is a complete starter ready for local use and deployment. Add improvements before public deploy (HTTPS, env secrets, rate-limiting, validations).
