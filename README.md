# Chatbot Backend

Node.js + Express.js backend for an AI chatbot using Google Gemini API.

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- Axios (for calling Google Gemini API)
- dotenv
- CORS
- Morgan

## Authentication

- JWT-based authentication
- Endpoints: `POST /api/auth/register` and `POST /api/auth/login`
- Include token as `Authorization: Bearer <token>` for protected routes

## Setup

1. Copy `.env.example` to `.env` and fill in `MONGO_URI` and `GEMINI_API_KEY`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start server:
   ```bash
   npm run dev
   ```

## API Endpoints

- `POST /api/auth/register` - register new user, body: `{ email, password }`
- `POST /api/auth/login` - login user, body: `{ email, password }` (returns token)

- `POST /api/conversations` - create conversation, body: `{ title }` (requires auth)
- `GET /api/conversations` - list user conversations (supports `page` and `limit` query params, requires auth)
- `GET /api/conversations/:conversationId/messages` - list messages (query `page` and `limit` optional, requires auth)
- `POST /api/chat` - send user message, body: `{ conversationId, message }` (requires auth)

## Notes

- Only the last 8 messages are sent to Gemini for context to reduce token usage.
- API key is kept server‑side only.
- MongoDB models enforce indexes for performance.

## License

MIT
