import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import mysql from 'mysql2/promise'
import bcrypt from 'bcryptjs'
import nodemailer from 'nodemailer'
import crypto from 'crypto'

dotenv.config()

const app = express()
app.use(express.json())
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173' }))

let db
async function initDb() {
  // First create a connection without specifying a database
  // This allows us to create the database if it doesn't exist
  try {
    const dbName = process.env.DB_NAME || 'kdu_app';
    console.log(`Connecting to existing database '${dbName}'...`);
    
    // Try connecting directly to the specified database
    // If connection fails, we'll use the mock database
    db = await mysql.createPool({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: dbName,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Create admins table
    await db.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(120) NOT NULL,
        last_name VARCHAR(120) NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(60),
        department VARCHAR(120),
        password_hash VARCHAR(255) NOT NULL,
        access_level ENUM('SUPER_ADMIN', 'ADMIN') DEFAULT 'ADMIN',
        is_verified TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create counsellors table
    await db.query(`
      CREATE TABLE IF NOT EXISTS counsellors (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(120) NOT NULL,
        last_name VARCHAR(120) NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(60),
        specialization VARCHAR(150),
        office_location VARCHAR(100),
        available_hours VARCHAR(100),
        password_hash VARCHAR(255) NOT NULL,
        is_verified TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create lecturers table
    await db.query(`
      CREATE TABLE IF NOT EXISTS lecturers (
        id INT AUTO_INCREMENT PRIMARY KEY,
        first_name VARCHAR(120) NOT NULL,
        last_name VARCHAR(120) NOT NULL,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(60),
        faculty VARCHAR(80),
        department VARCHAR(120),
        subject_area VARCHAR(150),
        employee_id VARCHAR(50),
        password_hash VARCHAR(255) NOT NULL,
        is_verified TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create central email tracking table - MASTER EMAIL REGISTRY
    await db.query(`
      CREATE TABLE IF NOT EXISTS email_registry (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        email_hash VARCHAR(64) NOT NULL UNIQUE,
        user_type ENUM('ADMIN', 'COUNSELLOR', 'LECTURER') NOT NULL,
        user_id INT NOT NULL,
        first_name VARCHAR(120) NOT NULL,
        last_name VARCHAR(120) NOT NULL,
        registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_email (email),
        INDEX idx_email_hash (email_hash)
      )
    `);

    // Drop and recreate email_verifications table to remove foreign key constraints
    await db.query(`DROP TABLE IF EXISTS email_verifications`);
    await db.query(`
      CREATE TABLE email_verifications (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        user_type ENUM('ADMIN', 'COUNSELLOR', 'LECTURER') NOT NULL,
        code VARCHAR(12) NOT NULL,
        expires_at DATETIME NOT NULL,
        used TINYINT(1) DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Drop the old users table since we now use role-based tables
    await db.query(`DROP TABLE IF EXISTS users`);

    // Create counselling_sessions table for counsellor-lecturer interactions
    await db.query(`
      CREATE TABLE IF NOT EXISTS counselling_sessions (
        id INT AUTO_INCREMENT PRIMARY KEY,
        lecturer_id INT NOT NULL,
        counsellor_id INT DEFAULT NULL,
        subject VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        priority ENUM('LOW', 'MEDIUM', 'HIGH') DEFAULT 'MEDIUM',
        status ENUM('PENDING', 'APPROVED', 'DECLINED', 'COMPLETED') DEFAULT 'PENDING',
        session_date DATETIME DEFAULT NULL,
        session_notes TEXT DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Create test users for all roles if they don't exist
    await createTestUsers();

    console.log('Database schema initialized successfully');
    return true;
  } catch (err) {
    console.error('Error initializing database:', err.message);
    console.error('Error code:', err.code);
    console.error('Error details:', err);
    
    if (err.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('\nAccess denied. Please check your MySQL username and password in .env file.');
      console.error('Make sure MySQL is running and the user has correct permissions.');
    }
    
    return false;
  }
}

async function createTestUsers() {
  try {
    const passwordHash = await bcrypt.hash('password', 10);

    // Create test admin
    const [existingAdmin] = await db.query('SELECT id FROM admins WHERE email = ?', ['admin@kdu.ac.lk']);
    if (existingAdmin.length === 0) {
      await db.query(
        'INSERT INTO admins (first_name, last_name, name, email, phone, department, password_hash, access_level, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ['Admin', 'User', 'Admin User', 'admin@kdu.ac.lk', '+94771234567', 'IT Services', passwordHash, 'ADMIN', 1]
      );
      console.log('Created test admin: admin@kdu.ac.lk (ADMIN)');
    }

    // Create test counsellor
    const [existingCounsellor] = await db.query('SELECT id FROM counsellors WHERE email = ?', ['counsellor@kdu.ac.lk']);
    if (existingCounsellor.length === 0) {
      await db.query(
        'INSERT INTO counsellors (first_name, last_name, name, email, phone, specialization, office_location, available_hours, password_hash, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ['John', 'Smith', 'John Smith', 'counsellor@kdu.ac.lk', '+94771234568', 'Student Counselling', 'Building A - Room 201', 'Mon-Fri 9AM-5PM', passwordHash, 1]
      );
      console.log('Created test counsellor: counsellor@kdu.ac.lk (COUNSELLOR)');
    }

    // Create test lecturer
    const [existingLecturer] = await db.query('SELECT id FROM lecturers WHERE email = ?', ['lecturer@kdu.ac.lk']);
    if (existingLecturer.length === 0) {
      await db.query(
        'INSERT INTO lecturers (first_name, last_name, name, email, phone, faculty, department, subject_area, employee_id, password_hash, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
        ['Sarah', 'Johnson', 'Sarah Johnson', 'lecturer@kdu.ac.lk', '+94771234569', 'FOC', 'IT', 'Software Engineering', 'EMP001', passwordHash, 1]
      );
      console.log('Created test lecturer: lecturer@kdu.ac.lk (LECTURER)');
    }
  } catch (err) {
    console.error('Error creating test users:', err);
  }
}

function makeTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

function generateCode(length = 6) {
  const chars = '0123456789'
  let out = ''
  for (let i = 0; i < length; i++) out += chars[Math.floor(Math.random() * chars.length)]
  return out
}

// Generate unique email hash ID for duplicate prevention
function generateEmailHash(email) {
  return crypto.createHash('sha256').update(email.toLowerCase().trim()).digest('hex')
}

// Check if email exists in email registry (master duplicate checker)
async function isEmailRegistered(email) {
  try {
    const emailLower = email.toLowerCase().trim()
    const emailHash = generateEmailHash(emailLower)
    
    const [result] = await db.query(
      'SELECT id, email, user_type, first_name, last_name FROM email_registry WHERE email_hash = ? OR email = ?',
      [emailHash, emailLower]
    )
    
    return result.length > 0 ? result[0] : null
  } catch (error) {
    console.error('Error checking email registry:', error)
    return null
  }
}

// Register email in central registry
async function registerEmailInRegistry(email, userType, userId, firstName, lastName) {
  try {
    const emailLower = email.toLowerCase().trim()
    const emailHash = generateEmailHash(emailLower)
    
    await db.query(
      'INSERT INTO email_registry (email, email_hash, user_type, user_id, first_name, last_name) VALUES (?, ?, ?, ?, ?, ?)',
      [emailLower, emailHash, userType, userId, firstName, lastName]
    )
    
    console.log(`✅ Email registered in registry: ${emailLower} (${userType})`)
    return true
  } catch (error) {
    console.error('Error registering email in registry:', error)
    return false
  }
}

app.get('/health', (req, res) => res.json({ ok: true }))

// COMPREHENSIVE EMAIL VALIDATION API - PREVENTS DUPLICATE REGISTRATIONS
app.post('/api/validate-email', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  
  try {
    const emailLower = email.toLowerCase().trim();
    const emailHash = generateEmailHash(emailLower);
    
    console.log('='.repeat(80));
    console.log(`🔒 DUPLICATE EMAIL VALIDATION - STARTING CHECK`);
    console.log(`📧 Email: ${emailLower}`);
    console.log(`🆔 Email Hash: ${emailHash.substring(0, 16)}...`);
    console.log('='.repeat(80));
    
    // Check EMAIL REGISTRY (Master duplicate prevention system)
    const registryCheck = await isEmailRegistered(emailLower);
    if (registryCheck) {
      console.log(`❌ DUPLICATE FOUND IN EMAIL REGISTRY:`);
      console.log(`   - Role: ${registryCheck.user_type}`);
      console.log(`   - Name: ${registryCheck.first_name} ${registryCheck.last_name}`);
      console.log(`   - Registry ID: ${registryCheck.id}`);
      console.log('='.repeat(80));
      
      return res.status(409).json({ 
        valid: false,
        error: 'DUPLICATE_EMAIL',
        message: `This email is already registered as ${registryCheck.user_type}: ${registryCheck.first_name} ${registryCheck.last_name}`,
        details: {
          existingRole: registryCheck.user_type,
          existingName: `${registryCheck.first_name} ${registryCheck.last_name}`,
          emailHash: emailHash.substring(0, 16) + '...'
        }
      });
    }
    
    // Double-check individual role tables as backup
    const tables = ['admins', 'counsellors', 'lecturers'];
    for (const table of tables) {
      const [rows] = await db.query(`SELECT email, first_name, last_name FROM ${table} WHERE email = ?`, [emailLower]);
      if (rows.length > 0) {
        const user = rows[0];
        console.log(`❌ DUPLICATE FOUND IN ${table.toUpperCase()} TABLE:`);
        console.log(`   - Name: ${user.first_name} ${user.last_name}`);
        console.log(`   - Email: ${user.email}`);
        console.log('='.repeat(80));
        
        return res.status(409).json({ 
          valid: false,
          error: 'DUPLICATE_EMAIL',
          message: `This email is already registered in ${table}: ${user.first_name} ${user.last_name}`,
          details: {
            existingRole: table.replace('s', '').toUpperCase(),
            existingName: `${user.first_name} ${user.last_name}`,
            emailHash: emailHash.substring(0, 16) + '...'
          }
        });
      }
    }
    
    console.log(`✅ EMAIL VALIDATION PASSED - Email ${emailLower} is available`);
    console.log('='.repeat(80));
    
    res.json({ 
      valid: true,
      message: 'Email is available for registration',
      emailHash: emailHash.substring(0, 16) + '...'
    });
    
  } catch (error) {
    console.error('❌ Email validation error:', error);
    res.status(500).json({ 
      valid: false,
      error: 'DATABASE_ERROR',
      message: 'Database error during email validation' 
    });
  }
});

// Check if email exists using the email registry (UNIQUE ID SYSTEM)
app.post('/api/check-email', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }
  
  try {
    const emailLower = email.toLowerCase().trim();
    const emailHash = generateEmailHash(emailLower);
    console.log(`🔍 Email uniqueness check: ${emailLower} (Hash: ${emailHash.substring(0, 12)}...)`);
    
    const existingUser = await isEmailRegistered(emailLower);
    
    if (existingUser) {
      console.log(`❌ DUPLICATE BLOCKED: Email ${emailLower} already registered as ${existingUser.user_type}: ${existingUser.first_name} ${existingUser.last_name}`);
      return res.json({ 
        exists: true, 
        role: existingUser.user_type,
        name: `${existingUser.first_name} ${existingUser.last_name}`,
        emailHash: emailHash.substring(0, 12) + '...'
      });
    }
    
    console.log(`✅ Email ${emailLower} is available for registration`);
    res.json({ exists: false, emailHash: emailHash.substring(0, 12) + '...' });
  } catch (error) {
    console.error('Error in email uniqueness check:', error);
    res.status(500).json({ error: 'Database error during email verification' });
  }
});

app.post('/api/signup', async (req, res) => {
  console.log('🚀 Signup request received:', req.body);
  const { firstName, lastName, email, phone, faculty, department, password, role } = req.body
  if (!firstName || !lastName || !email || !password || !role) {
    console.log('❌ Missing required fields:', { firstName, lastName, email, password, role });
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    // Check email uniqueness using EMAIL REGISTRY (UNIQUE ID SYSTEM)
    const emailLower = email.toLowerCase().trim();
    const emailHash = generateEmailHash(emailLower);
    console.log(`🔍 Email uniqueness verification: ${emailLower} (Hash: ${emailHash.substring(0, 12)}...)`);
    
    const existingUser = await isEmailRegistered(emailLower);
    
    if (existingUser) {
      console.log(`❌ REGISTRATION BLOCKED - Email already registered:`, {
        email: emailLower,
        existingRole: existingUser.user_type,
        existingName: `${existingUser.first_name} ${existingUser.last_name}`,
        registryId: existingUser.id
      });
      return res.status(409).json({ 
        error: 'This email already exists. Please use a different email address or login with your existing account.',
        details: {
          existingRole: existingUser.user_type,
          existingName: `${existingUser.first_name} ${existingUser.last_name}`
        }
      });
    }
    
    console.log(`✅ Email ${emailLower} is available for registration as ${role}`);

    const password_hash = await bcrypt.hash(password, 10);
    let result;

    // Insert into appropriate role table
    try {
      switch (role) {
        case 'ADMIN':
          [result] = await db.query(
            'INSERT INTO admins (first_name, last_name, name, email, phone, department, password_hash, access_level, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [firstName, lastName, `${firstName} ${lastName}`, emailLower, phone || null, department || 'Administration', password_hash, 'ADMIN', 1]
          );
          break;
          
        case 'COUNSELLOR':
          [result] = await db.query(
            'INSERT INTO counsellors (first_name, last_name, name, email, phone, specialization, office_location, available_hours, password_hash, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [firstName, lastName, `${firstName} ${lastName}`, emailLower, phone || null, 'General Counselling', 'TBD', 'Mon-Fri 9AM-5PM', password_hash, 1]
          );
          break;
          
        case 'LECTURER':
          [result] = await db.query(
            'INSERT INTO lecturers (first_name, last_name, name, email, phone, faculty, department, subject_area, employee_id, password_hash, is_verified) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [firstName, lastName, `${firstName} ${lastName}`, emailLower, phone || null, faculty || 'FOC', department || 'IT', 'General Studies', `EMP${Date.now()}`, password_hash, 1]
          );
          break;
          
        default:
          return res.status(400).json({ error: 'Invalid role specified' });
      }
    } catch (dbError) {
      console.log('🚨 Database insertion error:', dbError.message);
      
      // Check if it's a duplicate entry error (MySQL error code 1062)
      if (dbError.code === 'ER_DUP_ENTRY' || dbError.message.includes('Duplicate entry')) {
        console.log(`❌ Database constraint violation: Email ${emailLower} already exists`);
        return res.status(409).json({ error: 'This email already exists. Please use a different email address or login with your existing account.' });
      }
      
      // Re-throw other database errors
      throw dbError;
    }

    // Register email in central registry (UNIQUE ID SYSTEM)
    const userId = result.insertId;
    const registrySuccess = await registerEmailInRegistry(emailLower, role, userId, firstName, lastName);
    
    if (!registrySuccess) {
      console.log('⚠️ Warning: Email registry update failed, but user was created');
      // Note: We don't fail the registration if registry update fails
      // The unique constraints on individual tables will still prevent duplicates
    }

    console.log(`✅ ${role} registered and auto-verified: ${firstName} ${lastName} (${emailLower})`);
    console.log(`🆔 Email Registry: ${emailLower} → Hash: ${generateEmailHash(emailLower).substring(0, 12)}... → ID: ${userId}`);
    
    return res.json({ 
      ok: true, 
      message: 'Registration successful! You can now login.',
      emailId: generateEmailHash(emailLower).substring(0, 12) + '...'
    });
    
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
})

app.post('/api/verify', async (req, res) => {
  // Since we're auto-verifying users during signup, this endpoint returns success
  // In a production environment, you would implement proper email verification
  return res.json({ ok: true, message: 'Email verification not required in this system' });
})

app.post('/api/resend-verification', async (req, res) => {
  const { email } = req.body
  if (!email) return res.status(400).json({ error: 'Missing email' })
  
  try {
    // Find user in role-based tables
    let user = null;
    let userType = null;
    
    // Check admins table
    let [rows] = await db.query('SELECT id, is_verified FROM admins WHERE email = ?', [email.toLowerCase()]);
    if (rows.length) {
      user = rows[0];
      userType = 'ADMIN';
    } else {
      // Check counsellors table
      [rows] = await db.query('SELECT id, is_verified FROM counsellors WHERE email = ?', [email.toLowerCase()]);
      if (rows.length) {
        user = rows[0];
        userType = 'COUNSELLOR';
      } else {
        // Check lecturers table
        [rows] = await db.query('SELECT id, is_verified FROM lecturers WHERE email = ?', [email.toLowerCase()]);
        if (rows.length) {
          user = rows[0];
          userType = 'LECTURER';
        }
      }
    }
    
    if (!user) return res.status(404).json({ error: 'User not found' })
    
    // Check if already verified
    if (user.is_verified) return res.json({ ok: true, message: 'Already verified' })
    
    // Create new verification code
    const code = generateCode(6)
    const expiresAt = new Date(Date.now() + 1000 * 60 * 15) // 15 minutes
    await db.query('INSERT INTO email_verifications (user_id, user_type, code, expires_at) VALUES (?, ?, ?, ?)', [user.id, userType, code, expiresAt])

    // Send email
    try {
      const transporter = makeTransport()
      const mail = {
        from: process.env.SMTP_USER || 'noreply@example.com',
        to: email,
        subject: 'Your new verification code',
        text: `Your verification code is: ${code}`,
        html: `<p>Your verification code is: <strong>${code}</strong></p><p>This code expires in 15 minutes.</p>`,
      }
      await transporter.sendMail(mail)
      console.log(`Verification code sent to ${email}: ${code}`);
    } catch (emailErr) {
      console.error('Failed to send email but verification code created:', emailErr)
      // Don't fail the request if email sending fails
      return res.json({ 
        ok: true, 
        message: 'Verification code created but email sending failed. For testing, your code is: ' + code 
      })
    }

    return res.json({ ok: true, message: 'Verification code sent' })
  } catch (err) {
    console.error('Error resending verification:', err)
    return res.status(500).json({ error: 'Server error' })
  }
})

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body
  if (!email || !password) return res.status(400).json({ error: 'Missing email or password' })
  
  try {
    let user = null;
    let userRole = null;
    
    // Check in admins table
    const [adminRows] = await db.query('SELECT id, first_name, last_name, name, password_hash, is_verified FROM admins WHERE email = ?', [email.toLowerCase()]);
    if (adminRows.length > 0) {
      user = adminRows[0];
      userRole = 'ADMIN';
    }
    
    // Check in counsellors table if not found in admins
    if (!user) {
      const [counsellorRows] = await db.query('SELECT id, first_name, last_name, name, password_hash, is_verified FROM counsellors WHERE email = ?', [email.toLowerCase()]);
      if (counsellorRows.length > 0) {
        user = counsellorRows[0];
        userRole = 'COUNSELLOR';
      }
    }
    
    // Check in lecturers table if not found in previous tables
    if (!user) {
      const [lecturerRows] = await db.query('SELECT id, first_name, last_name, name, password_hash, is_verified FROM lecturers WHERE email = ?', [email.toLowerCase()]);
      if (lecturerRows.length > 0) {
        user = lecturerRows[0];
        userRole = 'LECTURER';
      }
    }
    
    // If user not found in any table
    if (!user) return res.status(404).json({ error: 'User not found' })
    
    const match = await bcrypt.compare(password, user.password_hash)
    if (!match) return res.status(401).json({ error: 'Invalid credentials' })
    
    if (!user.is_verified) return res.status(403).json({ error: 'Email not verified' })
    
    // Generate tokens (in a real app, you'd use JWT)
    const accessToken = `access-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    const refreshToken = `refresh-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    
    // Return user data with tokens
    return res.json({ 
      ok: true, 
      user: { 
        id: user.id, 
        first_name: user.first_name,
        last_name: user.last_name,
        name: user.name,
        email: email.toLowerCase(), 
        role: userRole 
      },
      accessToken,
      refreshToken
    })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ error: 'Server error' })
  }
})

// Counselling Request APIs
// Create a new counselling request (for students/mobile app)
app.post('/api/counselling-requests', async (req, res) => {
  const { subject, description, priority = 'MEDIUM' } = req.body;
  const studentId = req.body.studentId; // This would normally come from JWT token
  
  if (!subject || !description || !studentId) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  
  try {
    const [result] = await db.query(
      'INSERT INTO counselling_requests (student_id, subject, description, priority) VALUES (?, ?, ?, ?)',
      [studentId, subject, description, priority]
    );
    
    console.log(`📝 New counselling request created: ID ${result.insertId} from student ${studentId}`);
    return res.json({ ok: true, requestId: result.insertId, message: 'Counselling request submitted successfully' });
  } catch (err) {
    console.error('Error creating counselling request:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Get pending counselling requests (for counsellors) - REMOVED DUE TO OLD USERS TABLE DEPENDENCY
// This endpoint needs to be redesigned for the new role-based table structure

// Approve/Decline counselling request (for counsellors)
app.post('/api/counselling-requests/:id/respond', async (req, res) => {
  const requestId = req.params.id;
  const { action, counsellorId, sessionDate, notes } = req.body; // action: 'APPROVED' or 'DECLINED'
  
  if (!action || !counsellorId) {
    return res.status(400).json({ error: 'Missing action or counsellor ID' });
  }
  
  if (!['APPROVED', 'DECLINED'].includes(action)) {
    return res.status(400).json({ error: 'Invalid action. Must be APPROVED or DECLINED' });
  }
  
  try {
    const [result] = await db.query(
      'UPDATE counselling_requests SET status = ?, counsellor_id = ?, session_date = ?, session_notes = ? WHERE id = ?',
      [action, counsellorId, sessionDate || null, notes || null, requestId]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Request not found' });
    }
    
    console.log(`✅ Counselling request ${requestId} ${action.toLowerCase()} by counsellor ${counsellorId}`);
    return res.json({ ok: true, message: `Request ${action.toLowerCase()} successfully` });
  } catch (err) {
    console.error('Error responding to counselling request:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// Get counselling requests by counsellor - REMOVED DUE TO OLD USERS TABLE DEPENDENCY 
// This endpoint needs to be redesigned for the new role-based table structure

// 🧪 DUPLICATE EMAIL TESTING ENDPOINT 
app.post('/api/test-duplicate-prevention', async (req, res) => {
  const { testEmail } = req.body;
  if (!testEmail) {
    return res.status(400).json({ error: 'testEmail is required for testing' });
  }

  try {
    const emailLower = testEmail.toLowerCase().trim();
    const emailHash = generateEmailHash(emailLower);
    
    console.log('\n' + '🧪'.repeat(50));
    console.log('🧪 DUPLICATE EMAIL PREVENTION TESTING');
    console.log('🧪'.repeat(50));
    console.log(`📧 Test Email: ${emailLower}`);
    console.log(`🆔 Email Hash: ${emailHash}`);
    console.log('🧪'.repeat(50));
    
    // 1. Check email registry
    const registryResult = await isEmailRegistered(emailLower);
    console.log(`1️⃣ Email Registry Check:`, registryResult ? '❌ DUPLICATE FOUND' : '✅ NOT FOUND');
    if (registryResult) {
      console.log(`   - Role: ${registryResult.user_type}`);
      console.log(`   - Name: ${registryResult.first_name} ${registryResult.last_name}`);
    }
    
    // 2. Check individual tables
    const tables = ['admins', 'counsellors', 'lecturers'];
    const tableResults = {};
    
    for (const table of tables) {
      const [rows] = await db.query(`SELECT id, email, first_name, last_name FROM ${table} WHERE email = ?`, [emailLower]);
      tableResults[table] = rows.length > 0 ? rows[0] : null;
      console.log(`2️⃣ ${table.toUpperCase()} Table:`, rows.length > 0 ? '❌ DUPLICATE FOUND' : '✅ NOT FOUND');
      if (rows.length > 0) {
        console.log(`   - Name: ${rows[0].first_name} ${rows[0].last_name}`);
        console.log(`   - ID: ${rows[0].id}`);
      }
    }
    
    // 3. Overall result
    const isDuplicate = registryResult || Object.values(tableResults).some(result => result !== null);
    console.log('🧪'.repeat(50));
    console.log(`🏁 FINAL RESULT: ${isDuplicate ? '❌ EMAIL IS DUPLICATE' : '✅ EMAIL IS AVAILABLE'}`);
    console.log('🧪'.repeat(50) + '\n');
    
    return res.json({
      testEmail: emailLower,
      emailHash: emailHash.substring(0, 16) + '...',
      isDuplicate,
      registryCheck: registryResult,
      tableChecks: tableResults,
      recommendation: isDuplicate ? 'REGISTRATION SHOULD BE BLOCKED' : 'REGISTRATION SHOULD BE ALLOWED'
    });
    
  } catch (error) {
    console.error('🧪 Testing endpoint error:', error);
    return res.status(500).json({ error: 'Testing failed', details: error.message });
  }
});

// 📊 GET ALL REGISTERED EMAILS ENDPOINT (for debugging)
app.get('/api/registered-emails', async (req, res) => {
  try {
    console.log('📊 Fetching all registered emails...');
    
    // Get from email registry
    const [registryEmails] = await db.query('SELECT email, user_type, first_name, last_name, registered_at FROM email_registry ORDER BY registered_at DESC');
    
    // Get from individual tables
    const allEmails = [];
    
    const [admins] = await db.query('SELECT email, first_name, last_name, created_at FROM admins');
    const [counsellors] = await db.query('SELECT email, first_name, last_name, created_at FROM counsellors');
    const [lecturers] = await db.query('SELECT email, first_name, last_name, created_at FROM lecturers');
    
    admins.forEach(user => allEmails.push({ ...user, role: 'ADMIN', source: 'admins_table' }));
    counsellors.forEach(user => allEmails.push({ ...user, role: 'COUNSELLOR', source: 'counsellors_table' }));
    lecturers.forEach(user => allEmails.push({ ...user, role: 'LECTURER', source: 'lecturers_table' }));
    
    console.log(`📊 Found ${registryEmails.length} emails in registry, ${allEmails.length} total in role tables`);
    
    return res.json({
      totalRegistryEmails: registryEmails.length,
      totalRoleTableEmails: allEmails.length,
      registryEmails,
      roleTableEmails: allEmails
    });
    
  } catch (error) {
    console.error('📊 Error fetching registered emails:', error);
    return res.status(500).json({ error: 'Failed to fetch emails', details: error.message });
  }
});

const port = Number(process.env.APP_PORT || 4000)

// Add a mock db implementation for testing when MySQL is unavailable
const mockDb = {
  admins: [
    {
      id: 1,
      first_name: 'Admin',
      last_name: 'User',
      name: 'Admin User',
      email: 'admin@kdu.ac.lk',
      password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      is_verified: 1
    }
  ],
  counsellors: [
    {
      id: 1,
      first_name: 'John',
      last_name: 'Smith',
      name: 'John Smith',
      email: 'counsellor@kdu.ac.lk',
      password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      is_verified: 1
    }
  ],
  lecturers: [
    {
      id: 1,
      first_name: 'Sarah',
      last_name: 'Johnson',
      name: 'Sarah Johnson',
      email: 'lecturer@kdu.ac.lk',
      password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      is_verified: 1
    }
  ],
  verifications: [],
  
  query: async (sql, params = []) => {
    console.log('Mock DB Query (role-based tables):', sql);
    
    // Since we're using role-based tables, mock queries will just return empty results
    // The actual application should use MySQL, not the mock database
    return [[], []];
  }
};

// Initialize database and start server
initDb().then((success) => {
  if (!success) {
    console.log('MySQL access not available. Using in-memory mock database...');
    console.log('Note: This is a development mode only. Data will not be persisted.');
    console.log('See MYSQL-SETUP.md for instructions on setting up MySQL.');
    db = mockDb;
  } else {
    console.log('Successfully connected to MySQL database!');
  }
  
  app.listen(port, () => {
    console.log(`Server running on port ${port}${!success ? ' with mock database' : ' with MySQL database'}`);
    console.log(`Frontend origin: ${process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}`);
    console.log(`Test accounts available:`);
    console.log(`- Admin: admin@kdu.ac.lk / password`);
    console.log(`- Counsellor: counsellor@kdu.ac.lk / password`);
    console.log(`- Lecturer: lecturer@kdu.ac.lk / password`);
  });
}).catch(err => {
  console.error('Fatal error during startup:', err);
  console.warn('Falling back to mock database');
  db = mockDb;
  
  app.listen(port, () => {
    console.log(`Server running on port ${port} with mock database (after error)`);
    console.log(`Frontend origin: ${process.env.FRONTEND_ORIGIN || 'http://localhost:5173'}`);
  });
});
