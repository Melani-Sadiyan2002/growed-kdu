import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.env') });

async function checkPrimaryKeys() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'kdu_app_nodejs',
    });

    console.log('📊 Checking Primary Keys in All Tables:\n');

    // Check primary keys
    const [primaryKeys] = await connection.query(`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME as PRIMARY_KEY_COLUMN,
        DATA_TYPE,
        IS_NULLABLE,
        EXTRA
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND COLUMN_KEY = 'PRI'
      ORDER BY TABLE_NAME, ORDINAL_POSITION
    `, [process.env.DB_NAME || 'kdu_app_nodejs']);

    console.log('Primary Keys Found:');
    console.table(primaryKeys);

    // Check all tables
    const [tables] = await connection.query(`
      SELECT TABLE_NAME, ENGINE, TABLE_COLLATION 
      FROM INFORMATION_SCHEMA.TABLES 
      WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'
      ORDER BY TABLE_NAME
    `, [process.env.DB_NAME || 'kdu_app_nodejs']);

    console.log('\n📋 All Tables in Database:');
    console.table(tables);

    // Check foreign keys
    const [foreignKeys] = await connection.query(`
      SELECT 
        TABLE_NAME,
        COLUMN_NAME,
        CONSTRAINT_NAME,
        REFERENCED_TABLE_NAME,
        REFERENCED_COLUMN_NAME
      FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
      WHERE TABLE_SCHEMA = ? AND REFERENCED_TABLE_SCHEMA IS NOT NULL
      ORDER BY TABLE_NAME, CONSTRAINT_NAME
    `, [process.env.DB_NAME || 'kdu_app_nodejs']);

    console.log('\n🔗 Foreign Key Relationships:');
    console.table(foreignKeys);

    console.log('\n✅ Database structure verification completed!');

  } catch (err) {
    console.error('❌ Error checking database:', err);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

checkPrimaryKeys();