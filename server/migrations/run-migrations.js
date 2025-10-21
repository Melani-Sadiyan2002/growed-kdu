// Database migration script
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// Load environment variables
dotenv.config({ path: path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.env') });

async function runMigrations() {
  let connection;
  
  try {
    // Connect to MySQL server first to create database if it doesn't exist
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
    });
    
    const dbName = process.env.DB_NAME || 'kdu_app';
    console.log(`Creating database '${dbName}' if it doesn't exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    
    // Close the first connection and open a new one to the specific database
    await connection.end();
    
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: dbName,
    });

    // Read and run all migration files in order
    const migrationDir = path.dirname(fileURLToPath(import.meta.url));
    const migrationFiles = [
      '006-complete-schema-with-keys.sql'
    ];
    
    for (const fileName of migrationFiles) {
      const migrationFilePath = path.join(migrationDir, fileName);
      
      if (!fs.existsSync(migrationFilePath)) {
        console.log(`Migration file not found, skipping: ${fileName}`);
        continue;
      }
      
      console.log(`Running migration: ${fileName}`);
      const migrationSQL = fs.readFileSync(migrationFilePath, 'utf8');
      
      // Split and execute each SQL statement separately
      const statements = migrationSQL
        .split(';')
        .map(statement => statement.trim())
        .filter(statement => statement.length > 0);
      
      for (const statement of statements) {
        try {
          await connection.query(statement);
        } catch (error) {
          // Continue on error for ALTER TABLE statements that might already exist
          if (!error.message.includes('Duplicate key name') && 
              !error.message.includes('already exists') &&
              !error.message.includes('Multiple primary key defined')) {
            console.warn(`Warning in ${fileName}:`, error.message);
          }
        }
      }
      
      console.log(`✓ Migration ${fileName} completed!`);
    }
    
    console.log('All database migrations completed successfully!');
    
    // Create test users
    console.log('Creating test users if they don\'t exist...');
    const testUsers = [
      {
        first_name: 'Admin',
        last_name: 'User',
        name: 'Admin User',
        email: 'admin@kdu.ac.lk',
        password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
        role: 'ADMIN',
        is_verified: 1
      },
      {
        first_name: 'Student',
        last_name: 'User',
        name: 'Student User',
        email: 'student@kdu.ac.lk',
        password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
        role: 'STUDENT',
        is_verified: 1
      }
    ];
    
    for (const user of testUsers) {
      try {
        await connection.query(
          `INSERT IGNORE INTO users (first_name, last_name, name, email, password_hash, role, is_verified) 
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [user.first_name, user.last_name, user.name, user.email, user.password_hash, user.role, user.is_verified]
        );
      } catch (e) {
        console.log(`User ${user.email} already exists`);
      }
    }
    
    console.log('Test users created successfully!');
  } catch (err) {
    console.error('Error running migrations:', err);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

runMigrations();