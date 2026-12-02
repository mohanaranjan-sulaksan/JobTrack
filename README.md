# JobTrack – Job & Internship Application Tracker

JobTrack is a full-stack web application designed to help students and job seekers manage their job and internship applications in one place.

It provides a centralized dashboard to track application progress, manage interviews, view analytics, and receive notifications about upcoming interviews and follow-ups.

## Application Screenshots

### 1. Login Page

![JobTrack Login](screenshots/login.png)

### 2. Dashboard

![JobTrack Dashboard](screenshots/dashboard.png)

### 3. Interview Management

![JobTrack Interviews](screenshots/interview.png)

### 4. Analytics Dashboard

![JobTrack Analytics](screenshots/analytics1.png)
![JobTrack Analytics](screenshots/analytics2.png)

### 5. Notifications

![JobTrack Notifications](screenshots/notification.png)

## Features

### Authentication
- User registration and login
- Password hashing using bcrypt
- JWT-based authentication
- User-specific application data

### Application Management
- Add new job and internship applications
- View application details
- Edit and delete applications
- Search by company name or position
- Filter applications by status

### Interview Management
- Schedule interviews
- Manage interview details
- Update interview status
- Edit and delete interviews

### Analytics Dashboard
- View application statistics
- Visualize application progress using charts
- Analyze application statuses

### Notifications
- View upcoming interviews
- Track interviews scheduled for today
- Receive application follow-up reminders
- Search and filter notifications

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- Recharts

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
│   └── src/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   └── server.js
├── database/
│   └── schema.sql
├── screenshots/
│   ├── login.png
│   ├── dashboard.png
│   ├── interviews.png
│   ├── analytics.png
│   └── notifications.png
└── README.md
```

## Installation and Setup

### Prerequisites
- Node.js and npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/mohanaranjan-sulaksan/JobTrack.git
cd JobTrack
```

### 2. Setup the Database

Create a PostgreSQL database named `jobtrack_db`.

Run the SQL commands in:

`database/schema.sql`

### 3. Setup the Backend

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure your local PostgreSQL credentials and JWT secret.

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 4. Setup the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## Purpose

This project was developed to gain practical experience in full-stack web development, REST API development, authentication, database integration, and building a complete web application.

## Author

**Mohanaranjan Sulaksan**

Computer Engineering Undergraduate

- GitHub: [mohanaranjan-sulaksan](https://github.com/mohanaranjan-sulaksan)
- LinkedIn: [LinkedIn Profile](https://www.linkedin.com/in/mohanaranjan-sulaksan-2b41a1343/)
- Portfolio: [Personal Portfolio](https://portfolio-three-lime-66.vercel.app/)

## License

This project is available for educational and portfolio purposes.