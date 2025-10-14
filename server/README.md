# Backend for Figma Wireframe Starter (Signup + Email Verification)

This minimal backend provides signup, email verification, and login endpoints using Node.js, Express and MySQL. It is intended to be used with the React frontend present in the repository.

Features
- POST /api/signup — create a user record (unverified), generate a 6-digit code, store in DB, and send code via SMTP
- POST /api/verify — verify a user's email with the code and mark the account verified
- POST /api/login — authenticate an existing user (requires verified email)

Tech
- Node.js (ES Modules)
- Express
- MySQL (using `mysql2` pool)
- Nodemailer (for SMTP)
- bcryptjs (for password hashing)

Quick start
1. Copy `.env.example` to `.env` and fill in credentials (MySQL and SMTP). For Outlook/Office365 use `smtp.office365.com:587` and provide an account with app-password or SMTP enabled.

2. Create the database/tables:
   - Use the SQL file `migrations/001-init.sql` and run it against your MySQL server. Example:

   ```bash
   mysql -u root -p < migrations/001-init.sql
   ```

3. Install dependencies and run the server:

   ```powershell
   cd server
   npm install
   npm run dev   # requires nodemon, or use npm start
   ```

4. The backend will run on the port configured in `.env` (default 4000).

Frontend integration (React)
- The front end in this repo is a React app (Vite + React). The important endpoints are:
  - POST /api/signup { firstName, lastName, email, phone, faculty, department, password, role }
    - The backend will send a verification code to the provided email. Show the user a screen to enter the code.
  - POST /api/verify { email, code }
    - Call this to confirm the code. On success, navigate the user to the login page.
  - POST /api/login { email, password }
    - Returns minimal user profile on success.

Security notes
- This is a minimal demo. In production:
  - Use TLS for all endpoints
  - Use secure SMTP credentials and consider transactional email providers (SendGrid, Mailgun, Amazon SES)
  - Implement rate limiting and stronger password rules
  - Store secrets in a secure vault

If you want, I can implement the frontend wiring (call /api/signup from `src/pages/Signup.jsx`, show the code entry UI, and call /api/verify to confirm and then redirect to login). Let me know if you want me to proceed with that wiring now.
