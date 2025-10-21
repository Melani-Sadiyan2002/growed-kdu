# 🎓 GrowED KDU - Student Counselling & Academic Management System

A comprehensive web application for **KDU (Kotelawala Defence University)** that provides student counselling services, academic tracking, and administrative management with a modern React frontend and Node.js backend.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node.js](https://img.shields.io/badge/node.js-v18+-green.svg)
![React](https://img.shields.io/badge/react-v18+-blue.svg)
![MySQL](https://img.shields.io/badge/mysql-v8+-orange.svg)

## ✨ Features

### 🔐 **Authentication System**
- **Multi-role login**: Students, Counsellors, Lecturers, Admins
- **Secure password hashing** with bcrypt
- **Real-time email validation** with duplicate prevention
- **SHA-256 email hashing** for security

### 👥 **User Management**
- **Role-based access control** (RBAC)
- **Student profiles** with academic information
- **Counsellor specialization** tracking
- **Lecturer department** management
- **Admin dashboard** with system overview

### 📅 **Appointment System**
- **Counselling appointment** booking
- **Real-time status tracking** (Pending, Confirmed, Completed)
- **Counsellor availability** management
- **Appointment history** and notes
- **Priority-based scheduling**

### 📊 **Academic Tracking**
- **Student marks** and GPA calculation
- **Attendance monitoring** by subject
- **Subject management** with lecturer assignment
- **Academic progress** reports

### 🗄️ **Database Features**
- **15 tables** with proper primary keys
- **13 foreign key relationships** for data integrity
- **Optimized indexing** for performance
- **MySQL Workbench** compatible schema
- **Migration system** for database updates

## 🚀 **Quick Start**

### **Prerequisites**
- **Node.js** v18+ 
- **MySQL** v8.0+
- **Git** v2.40+
- **npm** v9+

### Frontend Setup
1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root directory with:
   ```
   VITE_API_BASE=http://localhost:4001
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open http://localhost:5173 in your browser

### Backend Setup

1. Install MySQL (if not already installed) - [See detailed instructions](./MYSQL-SETUP.md)

2. Set up the backend:
   ```bash
   cd server
   npm install
   ```

3. Start the backend server:
   ```powershell
   # In PowerShell
   .\start-server.ps1
   ```

   This script will:
   - Attempt to set up the database tables
   - Start the server on port 4001

## Database Configuration

The app uses MySQL for data persistence. During development, if MySQL is unavailable, the server will fall back to an in-memory mock database with pre-configured test accounts.

### Connection Details
Update `.env` file in the project root with your MySQL credentials:

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=your-password
DB_NAME=kdu_app
```

### Database Migrations
Database schema is automatically set up when you run `start-server.ps1`. If you need to run migrations manually:

```bash
cd server
npm run migrate
```

## Test Accounts

When using either MySQL or the mock database, these test accounts are available:

- Admin: admin@kdu.ac.lk / password
- Student: student@kdu.ac.lk / password

## Features

- **User Authentication**: Secure login with role-based access
- **Email Verification**: Registration with email verification flow
- **Role-Based UI**: Different interfaces for different user roles
- **Responsive Design**: Mobile-friendly UI built with Tailwind CSS

## Project Structure

- `src/` - React frontend code
  - `pages/` - Main application pages
  - `components/` - Reusable UI components
  - `utils/` - Utility functions
- `server/` - Express backend
  - `migrations/` - Database schema setup scripts
  - `index.js` - Main server file with API endpoints

## Development Guidelines

- **Environment Variables**: Keep sensitive data in `.env` files (never commit these)
- **Database Changes**: Add any schema changes to the migration scripts
- **API Testing**: The server includes a health check endpoint at `/health`
- **Fallback Mode**: The app works without MySQL for development (using mock data)

## Troubleshooting

- **Database Connection Issues**: Verify your MySQL credentials and that the MySQL service is running
- **Email Not Working**: Check your SMTP settings in the server `.env` file
- **API Connection Errors**: Make sure `VITE_API_BASE` is correctly pointing to your backend server