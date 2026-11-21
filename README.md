
# JobTrack – Job & Internship Application Tracker

JobTrack is a full-stack web application that helps users manage and track their job and internship applications in one place.

## Features

- User registration and login
- Secure password hashing using bcrypt
- JWT-based authentication
- Personal application dashboard
- Add and delete job applications
- Search applications by company or position
- Filter applications by status
- Dashboard statistics
- PostgreSQL database integration

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios

### Backend
- Node.js
- Express.js
- JSON Web Tokens (JWT)
- bcrypt

### Database
- PostgreSQL

## Project Structure

```text
jobtrack/
├── frontend/
├── backend/
└── database/
    └── schema.sql
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd jobtrack
```

### 2. Setup the backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and enter your local PostgreSQL credentials.

Start the backend:

```bash
npm run dev
```

Backend runs at:

http://localhost:5000

### 3. Setup the database

Create a PostgreSQL database named `jobtrack_db`.

Run the SQL commands in:

`database/schema.sql`

### 4. Setup the frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

http://localhost:5173

## Author

Computer Engineering Undergraduate

## License

This project is available for educational and portfolio purposes.
