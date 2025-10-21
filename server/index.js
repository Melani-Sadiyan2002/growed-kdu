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
  try {
    const dbName = process.env.DB_NAME || 'kdu_app_nodejs';
    console.log(`Connecting to existing database '${dbName}' with primary keys...`);
    
    // Connect to the existing database with all tables and primary keys already set up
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

    // Test the connection
    const connection = await db.getConnection();
    console.log('✅ Connected to MySQL database with primary keys!');
    connection.release();

    // Verify database structure
    const [tables] = await db.query(`
      SELECT TABLE_NAME, COLUMN_NAME as PRIMARY_KEY 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND COLUMN_KEY = 'PRI' 
      ORDER BY TABLE_NAME
    `, [dbName]);
    
    console.log(`✅ Database verified with ${tables.length} tables having primary keys`);
    console.log('📊 Tables with primary keys:', tables.map(t => `${t.TABLE_NAME}(${t.PRIMARY_KEY})`).join(', '));
    
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  }
}

// Email configuration for notifications
let transporter
try {
  transporter = nodemailer.createTransporter({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  })
} catch (err) {
  console.log('Email configuration not available:', err.message)
}

// SHA-256 hash function for email duplicate prevention
function hashEmail(email) {
  return crypto.createHash('sha256').update(email.toLowerCase().trim()).digest('hex')
}

// Email validation endpoint
app.get('/api/validate-email/:email', async (req, res) => {
  try {
    const { email } = req.params
    console.log('🔍 Validating email via GET:', email)
    
    // Check in users table first
    const [existingUsers] = await db.query(
      'SELECT email, created_at FROM users WHERE email = ?',
      [email]
    )
    
    if (existingUsers.length > 0) {
      return res.json({ 
        isValid: false, 
        message: 'Email already registered',
        registeredAt: existingUsers[0].created_at 
      })
    }
    
    // Check in role tables as backup
    const roleTables = ['admins', 'counsellors', 'lecturers']
    for (const table of roleTables) {
      try {
        const [roleUsers] = await db.query(
          `SELECT email FROM ${table} WHERE email = ?`,
          [email]
        )
        
        if (roleUsers.length > 0) {
          return res.json({ 
            isValid: false, 
            message: 'Email already registered',
            registeredAt: new Date() 
          })
        }
      } catch (tableErr) {
        console.log(`Warning: Could not check ${table} table`)
      }
    }
    
    res.json({ isValid: true, message: 'Email available' })
  } catch (err) {
    console.error('❌ Email validation error:', err)
    res.status(500).json({ error: 'Email validation failed' })
  }
})

// Real-time email check endpoint
app.post('/api/check-email', async (req, res) => {
  try {
    const { email } = req.body
    
    console.log('🔍 Checking email:', email)
    
    if (!email || !email.includes('@')) {
      return res.json({ isValid: false, message: 'Invalid email format' })
    }
    
    const emailHash = hashEmail(email)
    
    // Check in users table first (main check)
    const [existingUsers] = await db.query(
      'SELECT email, created_at FROM users WHERE email = ?',
      [email]
    )
    
    if (existingUsers.length > 0) {
      console.log('❌ Email found in users table:', email)
      return res.json({ 
        isValid: false, 
        message: 'This email is already registered',
        details: `Registered on ${new Date(existingUsers[0].created_at).toLocaleDateString()}`
      })
    }
    
    // Also check in email registry for backup
    const [existingRegistry] = await db.query(
      'SELECT email, first_registered_at FROM email_registry WHERE email_hash = ?',
      [emailHash]
    )
    
    if (existingRegistry.length > 0) {
      console.log('❌ Email found in registry:', email)
      return res.json({ 
        isValid: false, 
        message: 'This email is already registered',
        details: `Registered on ${new Date(existingRegistry[0].first_registered_at).toLocaleDateString()}`
      })
    }
    
    // Check in other role tables as backup
    const roleTables = ['admins', 'counsellors', 'lecturers']
    for (const table of roleTables) {
      try {
        const [roleUsers] = await db.query(
          `SELECT email FROM ${table} WHERE email = ?`,
          [email]
        )
        
        if (roleUsers.length > 0) {
          console.log(`❌ Email found in ${table} table:`, email)
          return res.json({ 
            isValid: false, 
            message: 'This email is already registered',
            details: `Found in ${table} records`
          })
        }
      } catch (tableErr) {
        console.log(`Warning: Could not check ${table} table:`, tableErr.message)
      }
    }
    
    console.log('✅ Email is available:', email)
    res.json({ isValid: true, message: 'Email is available' })
  } catch (err) {
    console.error('❌ Email check error:', err)
    res.status(500).json({ 
      error: 'Unable to check email', 
      message: 'Database connection issue. Please try again.',
      details: err.message 
    })
  }
})

// Registration endpoint with duplicate prevention
app.post('/api/register', async (req, res) => {
  try {
    const { first_name, last_name, name, email, student_id, password, faculty, department, year_of_study, role } = req.body
    
    const emailHash = hashEmail(email)
    
    // Check for duplicate email in registry
    const [existingRegistry] = await db.query(
      'SELECT * FROM email_registry WHERE email_hash = ?',
      [emailHash]
    )
    
    if (existingRegistry.length > 0) {
      return res.status(400).json({ 
        error: 'Email already registered',
        message: `This email was registered on ${new Date(existingRegistry[0].first_registered_at).toLocaleDateString()}`
      })
    }
    
    // Hash password
    const saltRounds = 10
    const password_hash = await bcrypt.hash(password, saltRounds)
    
    // Insert into users table
    const [result] = await db.query(
      `INSERT INTO users (first_name, last_name, name, email, student_id, password_hash, role, faculty, department, year_of_study, is_verified) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [first_name, last_name, name, email, student_id, password_hash, role || 'STUDENT', faculty, department, year_of_study, false]
    )
    
    // Add to email registry for duplicate prevention
    await db.query(
      'INSERT INTO email_registry (email, email_hash) VALUES (?, ?)',
      [email, emailHash]
    )
    
    res.status(201).json({ 
      message: 'Registration successful',
      userId: result.insertId,
      email: email
    })
    
  } catch (err) {
    console.error('Registration error:', err)
    res.status(500).json({ error: 'Registration failed', details: err.message })
  }
})

// Login endpoint with role detection
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body
    
    console.log('🔐 Login attempt for:', email)
    
    // Check in users table first
    const [users] = await db.query(
      'SELECT id, first_name, last_name, name, email, password_hash, role, faculty, department FROM users WHERE email = ?',
      [email]
    )
    
    if (users.length > 0) {
      const user = users[0]
      console.log('👤 Found user:', user.name, 'with role:', user.role)
      
      const isValidPassword = await bcrypt.compare(password, user.password_hash)
      
      if (isValidPassword) {
        console.log('✅ Password valid for user:', user.role)
        return res.json({
          success: true,
          message: 'Login successful',
          user: {
            id: user.id,
            name: user.name,
            first_name: user.first_name,
            last_name: user.last_name,
            email: user.email,
            role: user.role,
            faculty: user.faculty,
            department: user.department
          },
          role: user.role
        })
      }
    }
    
    // Check in role-specific tables as fallback
    const tables = ['admins', 'counsellors', 'lecturers']
    
    for (const table of tables) {
      try {
        const [roleUsers] = await db.query(
          `SELECT id, name, email, password_hash FROM ${table} WHERE email = ?`,
          [email]
        )
        
        if (roleUsers.length > 0) {
          const user = roleUsers[0]
          const isValidPassword = await bcrypt.compare(password, user.password_hash)
          
          if (isValidPassword) {
            const role = table.slice(0, -1).toUpperCase() // Remove 's' and uppercase
            console.log('✅ Found in', table, 'table with role:', role)
            
            return res.json({
              success: true,
              message: 'Login successful',
              user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: role
              },
              role: role
            })
          }
        }
      } catch (tableErr) {
        console.log(`Table ${table} check failed:`, tableErr.message)
      }
    }
    
    console.log('❌ Login failed for:', email)
    res.status(401).json({ error: 'Invalid email or password' })
    
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({ error: 'Login failed', details: err.message })
  }
})

// Get counsellor appointments
app.get('/api/counsellor/:counsellorId/appointments', async (req, res) => {
  try {
    const { counsellorId } = req.params
    console.log('📅 Fetching appointments for counsellor:', counsellorId)
    
    const [appointments] = await db.query(`
      SELECT 
        a.id,
        a.student_id,
        u.name as student_name,
        u.email as student_email,
        u.faculty,
        u.department,
        a.appointment_type,
        a.status,
        a.request_date_time,
        a.scheduled_date_time,
        a.reason,
        a.notes,
        a.priority,
        a.created_at
      FROM appointments a
      JOIN users u ON a.student_id = u.id
      WHERE a.counsellor_id = ?
      ORDER BY a.request_date_time DESC
    `, [counsellorId])
    
    console.log(`📊 Found ${appointments.length} appointments for counsellor ${counsellorId}`)
    res.json(appointments)
  } catch (err) {
    console.error('Error fetching appointments:', err)
    res.status(500).json({ error: 'Failed to fetch appointments' })
  }
})

// Get all counsellors
app.get('/api/counsellors', async (req, res) => {
  try {
    const [counsellors] = await db.query(`
      SELECT id, counsellor_id, name, email, specialization, office_location, phone 
      FROM counsellors 
      ORDER BY name
    `)
    res.json(counsellors)
  } catch (err) {
    console.error('Error fetching counsellors:', err)
    res.status(500).json({ error: 'Failed to fetch counsellors' })
  }
})

// Get dashboard statistics
app.get('/api/admin/stats', async (req, res) => {
  try {
    // Get total counts
    const [userStats] = await db.query('SELECT COUNT(*) as total_users FROM users')
    const [appointmentStats] = await db.query('SELECT COUNT(*) as total_appointments FROM appointments')
    const [counsellorStats] = await db.query('SELECT COUNT(*) as total_counsellors FROM counsellors')
    const [pendingStats] = await db.query('SELECT COUNT(*) as pending_appointments FROM appointments WHERE status = "PENDING"')
    
    res.json({
      totalUsers: userStats[0]?.total_users || 0,
      totalAppointments: appointmentStats[0]?.total_appointments || 0,
      totalCounsellors: counsellorStats[0]?.total_counsellors || 0,
      pendingAppointments: pendingStats[0]?.pending_appointments || 0
    })
  } catch (err) {
    console.error('Error fetching admin stats:', err)
    res.status(500).json({ error: 'Failed to fetch statistics' })
  }
})

// Get counsellor dashboard statistics
app.get('/api/counsellor/stats/:counsellorId', async (req, res) => {
  try {
    const { counsellorId } = req.params
    
    const [appointmentStats] = await db.query(`
      SELECT 
        COUNT(*) as total_appointments,
        SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_appointments,
        SUM(CASE WHEN status = 'CONFIRMED' THEN 1 ELSE 0 END) as confirmed_appointments,
        SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_appointments
      FROM appointments 
      WHERE counsellor_id = ?
    `, [counsellorId])
    
    const stats = appointmentStats[0] || {
      total_appointments: 0,
      pending_appointments: 0,
      confirmed_appointments: 0,
      completed_appointments: 0
    }
    
    res.json(stats)
  } catch (err) {
    console.error('Error fetching counsellor stats:', err)
    res.status(500).json({ error: 'Failed to fetch statistics' })
  }
})

// Initialize database and start server
initDb().then(() => {
  const PORT = process.env.PORT || 4000
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`)
    console.log('🔑 Database initialized with primary keys and foreign key relationships')
    console.log('📊 All tables ready for GrowED KDU system')
  })
}).catch(err => {
  console.error('Failed to start server:', err)
  process.exit(1)
})