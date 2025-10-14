# MySQL Setup Instructions

This document provides steps to install MySQL and configure it for use with the GrowED KDU application.

## Option 1: Install MySQL using MySQL Installer (Recommended)

1. **Download MySQL Installer**:
   - Go to [MySQL Downloads page](https://dev.mysql.com/downloads/installer/)
   - Download "MySQL Installer for Windows"

2. **Install MySQL**:
   - Run the downloaded installer
   - Choose the "Developer Default" setup type
   - Click through the installation steps
   - Set a root password (remember this password!)
   - Complete the installation

3. **Configure Application**:
   - Open the `.env` file in your application
   - Update the database connection details:
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASS=your_root_password
   DB_NAME=kdu_app
   ```

4. **Create Database**:
   - Open MySQL Command Line Client (installed with MySQL)
   - Enter your root password
   - Run the following commands:
   ```sql
   CREATE DATABASE IF NOT EXISTS kdu_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   USE kdu_app;
   ```

## Option 2: Use XAMPP (Alternative)

If you already have XAMPP installed:

1. **Start MySQL in XAMPP**:
   - Open XAMPP Control Panel
   - Start the MySQL service
   
2. **Create Database**:
   - Click "Admin" button next to MySQL in XAMPP Control Panel
   - This opens phpMyAdmin in your browser
   - Click "New" to create a new database
   - Name it "kdu_app" with "utf8mb4_unicode_ci" collation
   
3. **Configure Application**:
   - Open the `.env` file in your application
   - Update with XAMPP's default credentials:
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASS=
   DB_NAME=kdu_app
   ```

## Option 3: Use Docker (For Advanced Users)

If you prefer using Docker:

```bash
# Pull MySQL image
docker pull mysql:8.0

# Run MySQL container
docker run --name mysql-container -e MYSQL_ROOT_PASSWORD=password123 -e MYSQL_DATABASE=kdu_app -p 3306:3306 -d mysql:8.0

# Configure application to connect to Docker container
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_USER=root
# DB_PASS=password123
# DB_NAME=figma_app
```

## After Installation

Once MySQL is installed and configured:

1. **Initialize Database Schema**:
   - Navigate to the server directory: `cd server`
   - Run our migration script: `node migrations/run-migrations.js`
   
2. **Update .env File**:
   - Make sure your .env file has the correct database connection details
   
3. **Start the Server**:
   - Start the server with: `node server/index.js`
   
4. **Test Connection**:
   - The server should successfully connect to your MySQL database
   - You should see "Database schema initialized successfully" in the console