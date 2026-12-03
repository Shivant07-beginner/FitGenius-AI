# FitGenius AI

**Your AI-Powered Personal Fitness & Nutrition Companion**

FitGenius AI is a fitness and nutrition platform designed to help users manage workouts, track nutrition, monitor progress, and receive intelligent AI-powered insights.

The project combines a mobile application with a scalable backend to deliver a unified fitness experience.

---

## Features

### Fitness Management

- Workout planning and management
- Exercise tracking and workout sessions
- Set, repetition and weight logging
- Workout analytics and progress tracking
- Personalized fitness goals

### AI-Powered Nutrition

- AI-powered food recognition
- Automatic nutritional estimation
- Calorie and macronutrient tracking
- Food recognition history
- Nutrition planning and tracking
- Search and filter food recognition records

### AI Fitness Intelligence

- Personalized fitness recommendations
- AI fitness coaching architecture
- Recovery and workout insights
- Data-driven fitness guidance

### User Management

- User authentication
- Protected API routes
- User-specific fitness and nutrition data

---

## Tech Stack

### Mobile Application

- React Native
- Expo
- TypeScript
- Expo Router

### Backend

- Node.js
- Express.js
- TypeScript
- Sequelize ORM
- MySQL
- JWT Authentication
- Zod Validation

### AI & Data

- OpenAI Vision API
- AI-powered food recognition
- Nutrition and workout analytics

### Infrastructure

- Docker
- Docker Compose
- Git & GitHub

---

## Project Structure

```text
FitGenius-AI/
│
├── mobile/                  # React Native mobile application
│   ├── app/                 # Screens and navigation
│   ├── components/          # Reusable UI components
│   ├── config/              # App configuration
│   ├── context/             # Application context
│   ├── hooks/               # Custom hooks
│   ├── services/            # API services
│   └── storage/             # Local storage
│
├── server/                  # Node.js backend
│   ├── src/
│   │   ├── config/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── modules/
│   │   └── utils/
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## Getting Started

### Prerequisites

Install the following:

- Node.js
- npm
- MySQL
- Git
- Expo-compatible development environment

### 1. Clone the repository

```bash
git clone https://github.com/Shivant07-beginner/FitGenius-AI.git

cd FitGenius-AI
```

### 2. Setup the backend

```bash
cd server
npm install
```

Create your environment file:

```bash
cp .env.example .env
```

Configure your database credentials, JWT secrets, application port, and AI API key in `.env`.

Run the backend using the development script defined in `server/package.json`.

### 3. Setup the mobile application

Open another terminal:

```bash
cd mobile
npm install
```

Configure the mobile application's API base URL and other required environment variables using the provided example configuration.

Start Expo:

```bash
npx expo start
```

### 4. Docker

From the project root:

```bash
docker compose up -d
```

Check the Docker Compose configuration for the services and environment variables required by your setup.

---

## Environment Variables

The backend requires configuration for:

| Variable            | Purpose                    |
| ------------------- | -------------------------- |
| PORT                | Backend server port        |
| DB_HOST             | MySQL host                 |
| DB_PORT             | MySQL port                 |
| DB_NAME             | Database name              |
| DB_USER             | Database username          |
| DB_PASSWORD         | Database password          |
| JWT_SECRET          | Authentication secret      |
| OPENAI_API_KEY      | OpenAI API access          |
| OPENAI_VISION_MODEL | Vision model configuration |

Use the project's `.env.example` files as the source of truth for the exact configuration.

**Security:** Never commit `.env` files, API keys, passwords, or JWT secrets.

---

## API Overview

The backend provides modular REST API functionality for:

- Authentication and user management
- Fitness goals and workout planning
- Workout sessions and analytics
- Nutrition plans and tracking
- AI food recognition
- Food recognition history
- AI fitness coaching

Food Recognition History supports:

- Save recognition records
- Retrieve paginated history
- Search by recognized food name
- Filter by date
- Retrieve individual records
- Delete individual records
- Bulk delete records

---

## Development Roadmap

- [ ] Backend foundation and authentication
- [ ] Fitness and workout management
- [ ] Nutrition management foundation
- [ ] AI food recognition
- [ ] Food recognition history and CRUD operations
- [ ] Advanced AI fitness coaching
- [ ] AI-powered fitness analysis
- [ ] Background processing and optimization
- [ ] Complete mobile application integration
- [ ] Testing and API documentation
- [ ] Production deployment

---

## Project Goals

FitGenius AI aims to bring fitness management, nutrition tracking, and AI-powered guidance together in one platform.

The long-term vision is to build an intelligent fitness ecosystem that helps users make better decisions, understand their progress, and work toward their fitness goals.

---

## Author

**Shushant Sahu**

- GitHub: [@Shivant07-beginner](https://github.com/Shivant07-beginner)

---

## License

This project is currently under development. Licensing and distribution terms will be defined separately.

---

**FitGenius AI — Train Smarter. Eat Better. Evolve Stronger.**
