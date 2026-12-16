
# Sajjad Okhayri | Personal Portfolio

A modern, bilingual personal portfolio website built to showcase my skills, projects, experience, and articles.

## About The Project

Sajjad Portfolio is a full-stack personal portfolio website featuring a responsive design, Persian and English language support, and an admin dashboard for managing website content.

## Features

- Bilingual support (Persian and English)
- Responsive design
- Modern dark theme with gold accents
- Projects showcase
- Skills management
- Blog and articles
- Contact form
- Admin dashboard
- Profile management
- About section management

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
git clone https://github.com/OkhayriDeveloper/sajjad-portfolio.git
cd sajjad-portfolio
```

### 2. Setup Frontend

```bash
cd frontend
npm install
```

Create a `.env` file based on `.env.example` and configure the API URL.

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

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000/api
- Health Check: http://localhost:5000/api/health

## Developer

**Sajjad Okhayri**

- GitHub: [@OkhayriDeveloper](https://github.com/OkhayriDeveloper)

## License

This project is currently available for viewing and learning purposes. A formal license has not yet been added.
