# Sajjad Okhayri | Personal Portfolio

A modern, responsive, bilingual personal portfolio website built to showcase my skills, projects, and articles.

## Live Demo

**[View Portfolio Website](https://okhayrideveloper.github.io/sajjad-portfolio/)**

## About The Project

Sajjad Portfolio is a full-stack personal portfolio website designed to introduce my professional profile and showcase my web development projects.

The website supports Persian and English languages and includes an admin dashboard for managing website content.

## Features

- Persian and English language support
- Responsive design for desktop, tablet, and mobile
- Modern dark theme with gold accents
- Personal profile section
- About section management
- Skills showcase and management
- Projects showcase
- Blog and articles management
- Contact form
- Admin dashboard
- Profile and website content management

## Technologies Used

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- SQLite
- JWT Authentication
- bcryptjs

## Project Structure

```text
sajjad-portfolio/
├── backend/
│   ├── prisma/
│   ├── scripts/
│   └── src/
├── frontend/
│   ├── public/
│   └── src/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/OkhayriDeveloper/my-projects.git
cd my-projects/sajjad-portfolio
```

### 2. Setup Frontend

```bash
cd frontend
npm install
```

Create a `.env` file based on `.env.example` and configure the API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 3. Setup Backend

Open another terminal:

```bash
cd backend
npm install
```

Create a `.env` file based on `.env.example` and configure the required environment variables.

Generate Prisma Client and prepare the database:

```bash
npx prisma generate
npx prisma migrate deploy
```

Create the initial admin account using the project's setup script, then start the backend:

```bash
npm run dev
```

## Local Development URLs

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:5000/api |
| Health Check | http://localhost:5000/api/health |

## Developer

**Sajjad Okhayri**

- GitHub: [@OkhayriDeveloper](https://github.com/OkhayriDeveloper)
- Repository: [My Projects](https://github.com/OkhayriDeveloper/my-projects)

## License

This project is available for viewing and learning purposes. A formal license has not yet been added.