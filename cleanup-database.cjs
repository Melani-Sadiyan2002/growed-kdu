const mysql = require('mysql2/promise');
require('dotenv').config();



async function cleanupDatabase() {
  try {
    const db = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'kdu_app_nodejs'
    });

    console.log('🔧 Cleaning up database...');
    
    // Drop tables with foreign key dependencies first
    await db.query('DROP TABLE IF EXISTS email_verifications');
    console.log('✅ Dropped email_verifications table');
    
    await db.query('DROP TABLE IF EXISTS counselling_requests');  
    console.log('✅ Dropped counselling_requests table');
    
    await db.query('DROP TABLE IF EXISTS counselling_sessions');
    console.log('✅ Dropped counselling_sessions table');
    
    // Now drop users table
    await db.query('DROP TABLE IF EXISTS users');
    console.log('✅ Dropped users table');
    
    // Recreate email_verifications without foreign keys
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
    console.log('✅ Recreated email_verifications table');
    
    // Show remaining tables
    const [tables] = await db.query('SHOW TABLES');
    console.log('\n📋 Current tables in database:');
    tables.forEach(table => {
      console.log(`   - ${Object.values(table)[0]}`);
    });
    
    // Show role-based table data
    const [admins] = await db.query('SELECT COUNT(*) as count FROM admins');
    const [counsellors] = await db.query('SELECT COUNT(*) as count FROM counsellors');
    const [lecturers] = await db.query('SELECT COUNT(*) as count FROM lecturers');
    
    console.log('\n📊 Role-based table counts:');
    console.log(`   - Admins: ${admins[0].count}`);
    console.log(`   - Counsellors: ${counsellors[0].count}`);
    console.log(`   - Lecturers: ${lecturers[0].count}`);
    
    await db.end();
    console.log('\n✅ Database cleanup completed successfully!');
    
  } catch (error) {
    console.error('❌ Database cleanup failed:', error.message);
    process.exit(1);
  }
}

cleanupDatabase();