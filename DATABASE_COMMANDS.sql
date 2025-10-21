-- MySQL Commands to View Database with Primary Keys
-- GrowED KDU Database Inspection Commands

-- 1. Connect to MySQL (run this first in terminal)
-- mysql -u root -p

-- 2. Use the database
USE kdu_app_nodejs;

-- 3. Show all tables
SHOW TABLES;

-- 4. Show primary keys for all tables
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

-- 5. Show foreign key relationships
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

-- 6. Show table structures (one by one)
DESCRIBE users;
DESCRIBE admins;
DESCRIBE counsellors;
DESCRIBE lecturers;
DESCRIBE subjects;
DESCRIBE student_marks;
DESCRIBE attendance;
DESCRIBE appointments;
DESCRIBE study_materials;
DESCRIBE messages;
DESCRIBE self_help_resources;
DESCRIBE counselling_sessions;
DESCRIBE email_registry;
DESCRIBE email_verifications;
DESCRIBE user_subject_views;

-- 7. Show indexes for each table
SHOW INDEX FROM users;
SHOW INDEX FROM appointments;
SHOW INDEX FROM attendance;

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
SELECT 'student_marks', COUNT(*) FROM student_marks
UNION ALL
SELECT 'attendance', COUNT(*) FROM attendance
UNION ALL
SELECT 'appointments', COUNT(*) FROM appointments
UNION ALL
SELECT 'study_materials', COUNT(*) FROM study_materials
UNION ALL
SELECT 'messages', COUNT(*) FROM messages
UNION ALL
SELECT 'self_help_resources', COUNT(*) FROM self_help_resources
UNION ALL
SELECT 'counselling_sessions', COUNT(*) FROM counselling_sessions
UNION ALL
SELECT 'email_registry', COUNT(*) FROM email_registry
UNION ALL
SELECT 'email_verifications', COUNT(*) FROM email_verifications
UNION ALL
SELECT 'user_subject_views', COUNT(*) FROM user_subject_views;

-- 9. Show sample data from key tables
SELECT * FROM users LIMIT 5;
SELECT * FROM counsellors LIMIT 5;
SELECT * FROM appointments LIMIT 5;

-- 10. Show table creation statements
SHOW CREATE TABLE users;
SHOW CREATE TABLE appointments;
SHOW CREATE TABLE counsellors;