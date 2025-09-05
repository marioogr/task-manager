# Task Backend

A simple backend application for managing tasks, built with Node.js, Express, and Prisma.

## Features

- User authentication
- Task management (CRUD operations)
- Middleware for error handling
- Logging with Pino
- Environment variable management with dotenv

## Getting Started

1. Clone the repository
2. Install dependencies
   ```bash
   npm install
   ```
3. Set up your environment variables by creating a `.env` file based on the `.env.example` file.
4. Run database migrations
   ```bash
   npx prisma migrate dev --name init
   ```
5. Start the development server
   ```bash
   npm run dev
   ```
6. Open your browser and navigate to `http://localhost:3000`
7. Run tests (if applicable)
   ```bash
   npm test
   ```
8. Build the project for production
   ```bash
   npm run build
   ```
9. Start the production server

   ```bash
   npm start
   ```
## Technologies Used
- Node.js
- Express
- TypeScript
- Prisma
- PostgreSQL (or any other supported database)
- Socket.IO (for real-time communication)
- Swagger (for API documentation)
- Jest (for testing)
- Pino (for logging)
- dotenv (for environment variable management)
- Zod (for schema validation)
- ESLint (for linting)
- Prettier (for code formatting)
- TSX (for running TypeScript files directly)
- Jest (for testing)
- Supertest (for HTTP assertions in tests)
- Cors (for handling Cross-Origin Resource Sharing)
- Helmet (for securing HTTP headers)
