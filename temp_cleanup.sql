-- Drop the old users table and any foreign key constraints
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS email_verifications;
SET FOREIGN_KEY_CHECKS = 1;

-- Recreate email_verifications table without foreign keys
CREATE TABLE email_verifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    user_type ENUM('ADMIN', 'COUNSELLOR', 'LECTURER') NOT NULL,
    code VARCHAR(12) NOT NULL,
    expires_at DATETIME NOT NULL,
    used TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Show all tables
SHOW TABLES;

-- Show the three role-based tables
SELECT 'ADMINS TABLE' as table_info, id, name, email, is_verified, created_at FROM admins
UNION ALL
SELECT '', '', '', '', '', ''
UNION ALL  
SELECT 'COUNSELLORS TABLE', id, name, email, is_verified, created_at FROM counsellors
UNION ALL
SELECT '', '', '', '', '', ''
UNION ALL
SELECT 'LECTURERS TABLE', id, name, email, is_verified, created_at FROM lecturers;
