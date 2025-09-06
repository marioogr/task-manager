# Task Management System

A complete task management system with REST API backend and real-time frontend using WebSockets.

## Table of Contents

- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Setup](#project-setup)
- [Development](#development)
- [API Documentation](#api-documentation)
- [Database Management](#database-management)
- [Testing](#testing)
- [Project Structure](#project-structure)
- [Available Scripts](#available-scripts)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)


## Architecture

This project follows a **layered architecture** with clear separation of concerns, designed for maintainability, testability, and scalability.

### Architectural Principles

**1. Separation of Concerns**
- Each layer has a single responsibility
- Business logic is isolated from infrastructure concerns
- Clean interfaces between layers

**2. Dependency Inversion**
- High-level modules don't depend on low-level modules
- Both depend on abstractions (interfaces)
- Easy to mock and test components

**3. Domain-Driven Design (DDD)**
- Code organized around business domains (tasks)
- Clear boundaries between modules
- Domain logic encapsulated in services

### Layer Structure

```
┌─────────────────────────────────┐
│           Frontend              │ ← Presentation Layer
│     (HTML/CSS/JavaScript)       │
└─────────────────────────────────┘
                 │
            HTTP/WebSocket
                 │
┌─────────────────────────────────┐
│        API Layer (Routes)       │ ← Interface Layer
│      Controllers & Middleware   │
└─────────────────────────────────┘
                 │
┌─────────────────────────────────┐
│       Business Layer            │ ← Domain Layer
│         Services                │
└─────────────────────────────────┘
                 │
┌─────────────────────────────────┐
│       Data Layer                │ ← Infrastructure Layer
│    Repositories & Database      │
└─────────────────────────────────┘
```

### Why This Architecture?

**Maintainability**
- Clear code organization makes it easy to locate and modify functionality
- Changes in one layer don't affect others
- New features can be added without breaking existing code

**Testability**
- Each layer can be tested independently
- Dependencies can be easily mocked
- Unit tests are fast and reliable

**Scalability**
- Modular design allows for easy feature additions
- Layers can be optimized independently
- Multiple developers can work on different modules simultaneously

**Real-time Capabilities**
- WebSocket integration provides instant updates
- Event-driven architecture enables reactive user interfaces
- Efficient data synchronization between clients

**Development Experience**
- TypeScript provides compile-time error checking
- Hot reload for fast development cycles
- Comprehensive testing suite ensures code quality

### Key Design Decisions

**1. Repository Pattern**
- Abstracts data access logic
- Makes testing easier with mock implementations
- Allows switching databases without changing business logic

**2. Service Layer**
- Contains all business logic
- Emits domain events for real-time updates
- Validates business rules before data persistence


## Technology Stack

### Backend

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **TypeScript** - Static typing
- **Prisma** - ORM and database migrations
- **PostgreSQL** - Database
- **Socket.IO** - WebSocket implementation
- **Zod** - Schema validation
- **Jest** - Testing framework
- **Pino** - Structured logging

### Frontend

- **HTML5** - Structure
- **CSS3** - Styling and responsiveness
- **JavaScript ES6+** - Client-side logic
- **Socket.IO Client** - WebSocket connection
- **Fetch API** - HTTP requests

### Development Tools

- **ESLint** - Code linting
- **Prettier** - Code formatting
- **TSX** - Direct TypeScript execution
- **Docker** - Containerization
- **Git** - Version control

## Project Setup

### Prerequisites

Ensure you have the following installed:

- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **PostgreSQL** >= 15.0
- **Git**

### 1. Clone the Repository

```bash
git clone <repository-url>
cd task-backend
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Environment Configuration

Create a `.env` file in the project root:

```bash
cp .env.example .env
```

Configure the variables in the `.env` file:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/task_db"

# Server
PORT=3000
NODE_ENV=development

# Logging
LOG_LEVEL=info
```

### 4. Database Setup

#### Option A: Local PostgreSQL

```bash
# Create database
createdb task_db

# Run migrations
npm run prisma:migrate

# Seed with sample data
npm run prisma:seed
```

#### Option B: Docker

```bash
# Start PostgreSQL with Docker
docker-compose up -d

# Run migrations
npm run prisma:migrate

# Seed with sample data
npm run prisma:seed
```

### 5. Verify Setup

```bash
# Check database status
npm run db:util stats

# Generate Prisma client
npm run prisma:generate
```

## Development

### Start Development Servers

```bash
# Backend on port 3000
npm run dev

# Frontend on port 8080 (new terminal)
cd task-frontend
node server.js
```

### Access the Application

- **Frontend**: http://localhost:8080
- **REST API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api-docs

## API Documentation

### Task Endpoints

| Method   | Endpoint         | Description     |
| -------- | ---------------- | --------------- |
| `GET`    | `/api/tasks`     | List all tasks  |
| `POST`   | `/api/tasks`     | Create new task |
| `PUT`    | `/api/tasks/:id` | Update task     |
| `DELETE` | `/api/tasks/:id` | Delete task     |

### Request/Response Examples

#### Create Task

```bash
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Sample Task","description":"Task description"}'
```

#### List Tasks

```bash
curl http://localhost:3000/tasks
```

#### Update Task

```bash
curl -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"status":"completada"}'
```

### WebSocket Events

| Event          | Description      | Payload                |
| -------------- | ---------------- | ---------------------- |
| `task.created` | New task created | Complete `Task` object |
| `task.updated` | Task updated     | `{id, status}`         |
| `task.deleted` | Task deleted     | `{id}`                 |

#### WebSocket Connection

```javascript
// Connect to task namespace
const socket = io('http://localhost:3000/task');

// Listen for events
socket.on('task.created', (task) => {
  console.log('New task:', task);
});

socket.on('task.updated', (update) => {
  console.log('Task updated:', update);
});

socket.on('task.deleted', (data) => {
  console.log('Task deleted:', data);
});
```

## Database Management

### Available Seeds

#### Standard Seed (`npm run prisma:seed`)

Sample data for demonstration with 12 tasks:

- 4 completed tasks
- 2 in-progress tasks
- 6 pending tasks

#### Full Reset

```bash
npm run prisma:reset
```

## Testing

### Run Tests

```bash
# All tests
npm test

# Specific test file
npm test task.service.spec.ts

# Watch mode
npm run test:watch

# Coverage report
npm run test:coverage
```

### Test Structure

```
src/tests/
├── middlewares/
│   ├── errorHandler.spec.ts
│   └── validate.spec.ts
└── tasks/
    ├── task.controller.spec.ts
    ├── task.service.spec.ts
    ├── task.repo.prisma.spec.ts
    └── task.validators.spec.ts
```

## Project Structure

```
task-backend/
├── prisma/                 # Database schema and migrations
│   ├── schema.prisma
│   ├── seed.ts
│   └── migrations/
├── src/
│   ├── app.ts              # Express configuration
│   ├── server.ts           # Entry point
│   ├── config/             # Application configuration
│   ├── docs/               # API documentation
│   ├── infra/              # Infrastructure layer
│   │   ├── prismaClient.ts
│   │   └── websocket/      # WebSocket setup
│   ├── middlewares/        # Global middlewares
│   ├── modules/            # Domain modules
│   │   └── task/           # Task module
│   ├── shared/             # Shared utilities
│   └── tests/              # Unit tests
├── task-frontend/          # Standalone frontend
│   ├── index.html
│   ├── app.js
│   ├── index.css
│   └── server.js
├── docker-compose.yml      # Docker configuration
├── package.json
└── README.md
```

## Available Scripts

### Development

```bash
npm run dev          # Start server with hot reload
npm run build        # Compile TypeScript
npm start           # Start production server
```

### Database

```bash
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run migrations
npm run prisma:studio      # Open Prisma Studio
npm run prisma:seed        # Seed with sample data
npm run prisma:seed:dev    # Seed with development data
npm run prisma:reset       # Full reset + seed
```

### Testing

```bash
npm test             # Run tests
npm run test:watch   # Tests in watch mode
npm run test:coverage # Coverage report
```

### Code Quality

```bash
npm run lint         # ESLint linting
npm run format       # Prettier formatting
```

### Frontend

```bash
# Start frontend server (port 8080)
cd task-frontend && node server.js

# Alternative with static server
npx serve task-frontend -p 8080
```

### Docker

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Troubleshooting

### Port Already in Use

```bash
# Free port 3000
lsof -ti:3000 | xargs kill -9

# Change port in .env
PORT=3001
```

### Database Connection Issues

```bash
# Full reset
npm run prisma:reset

# Regenerate client
npm run prisma:generate

# Check PostgreSQL status
docker-compose ps
# or
pg_isready -h localhost -p 5432
```

### WebSocket Connection Problems

- Verify backend is running on port 3000
- Check CORS configuration in `src/app.ts`
- Ensure frontend is served via HTTP (not file://)
- Review Socket.IO configuration in browser console

### Common Validation Errors

- Empty title (required field)
- Title longer than 100 characters
- Description longer than 500 characters
- Invalid status values

## Quick Start Guide

For developers who want to get started immediately:

### 1. Prerequisites Check

```bash
node --version  # >= 18.0.0
```

### 2. Fast Setup

```bash
# Clone and install
git clone <repo-url>
cd task-backend
npm install 

# Database with Docker
docker-compose up -d
cp .env.example .env

# Setup database
npm run prisma:migrate
npm run prisma:seed:dev
```

if you have legacy dependencies or issues, run:
```bash
npm install --legacy-peer-deps
```

### 3. Start Development

```bash
# Terminal 1: Backend
npm run dev

# Terminal 2: Frontend
cd task-frontend && node server.js
```

### 4. Verify Installation

- Frontend: http://localhost:8080
- API: http://localhost:3000/tasks
- Docs: http://localhost:3000/api-docs

