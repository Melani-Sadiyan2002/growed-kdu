-- SQL Commands to View GrowED KDU Database with Primary Keys
-- Copy and paste these commands into MySQL Workbench or MySQL command line

-- 1. Connect to the database
USE kdu_app_nodejs;

-- 2. Show all tables
SHOW TABLES;

-- 3. Show primary keys for all tables
SELECT 
    TABLE_NAME,
    COLUMN_NAME as PRIMARY_KEY_COLUMN,
    DATA_TYPE,
    IS_NULLABLE,
    COLUMN_DEFAULT,
    EXTRA
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'kdu_app_nodejs' 
AND COLUMN_KEY = 'PRI'
ORDER BY TABLE_NAME;

-- 4. Show foreign key relationships
SELECT 
    TABLE_NAME,
    COLUMN_NAME,
    CONSTRAINT_NAME,
    REFERENCED_TABLE_NAME,
    REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'kdu_app_nodejs' 
AND REFERENCED_TABLE_SCHEMA IS NOT NULL
ORDER BY TABLE_NAME, CONSTRAINT_NAME;

-- 5. Show detailed structure of key tables
DESCRIBE users;
DESCRIBE counsellors;
DESCRIBE appointments;
DESCRIBE student_marks;
DESCRIBE attendance;

-- 6. Show indexes for performance verification
SHOW INDEX FROM users;
SHOW INDEX FROM appointments;
SHOW INDEX FROM counsellors;

-- 7. Show table creation statements (to see full structure)
SHOW CREATE TABLE users;
SHOW CREATE TABLE appointments;
SHOW CREATE TABLE counsellors;

-- 8. Count records in each table
SELECT 'users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'admins', COUNT(*) FROM admins
UNION ALL
SELECT 'counsellors', COUNT(*) FROM counsellors
UNION ALL
SELECT 'lecturers', COUNT(*) FROM lecturers
UNION ALL
SELECT 'subjects', COUNT(*) FROM subjects
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL
SELECT 'attendance', COUNT(*) FROM attendance
UNION ALL
SELECT 'student_marks', COUNT(*) FROM student_marks;

-- 9. Show sample data from key tables
SELECT id, name, email, role, faculty FROM users LIMIT 5;
SELECT id, name, email, specialization FROM counsellors LIMIT 5;
SELECT id, student_id, counsellor_id, status, request_date_time FROM appointments LIMIT 5;

-- 10. Verify primary key constraints
SELECT 
    tc.TABLE_NAME,
    tc.CONSTRAINT_NAME,
    tc.CONSTRAINT_TYPE,
    kcu.COLUMN_NAME
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
    ON tc.CONSTRAINT_NAME = kcu.CONSTRAINT_NAME
WHERE tc.TABLE_SCHEMA = 'kdu_app_nodejs'
AND tc.CONSTRAINT_TYPE = 'PRIMARY KEY'
ORDER BY tc.TABLE_NAME;

-- 11. Show all constraints (Primary and Foreign Keys)
SELECT 
    CONSTRAINT_NAME,
    TABLE_NAME,
    CONSTRAINT_TYPE,
    IS_DEFERRABLE,
    INITIALLY_DEFERRED
FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
WHERE TABLE_SCHEMA = 'kdu_app_nodejs'
ORDER BY CONSTRAINT_TYPE, TABLE_NAME;

-- 12. Show database engine and collation info
SELECT 
    TABLE_NAME,
    ENGINE,
    TABLE_COLLATION,
    TABLE_ROWS,
    CREATE_TIME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_SCHEMA = 'kdu_app_nodejs'
AND TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;