-- Add Foreign Key Relationships to GrowED KDU Database
-- This migration adds proper relationships between tables for data integrity

USE kdu_app_nodejs;

-- First, let's ensure all tables exist and have proper structure
-- Add any missing columns if needed

-- Add foreign key constraints to counselling_sessions table
ALTER TABLE counselling_sessions 
ADD CONSTRAINT fk_counselling_sessions_lecturer 
FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE counselling_sessions 
ADD CONSTRAINT fk_counselling_sessions_counsellor 
FOREIGN KEY (counsellor_id) REFERENCES counsellors(id) ON DELETE SET NULL ON UPDATE CASCADE;

-- Add foreign key constraint to email_verifications table
-- Note: Since email_verifications can reference multiple tables (admins, counsellors, lecturers)
-- We'll use a composite approach with user_type to identify which table to reference

-- Create additional tables for better relationship management

-- Create appointments table for better counselling session management
CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lecturer_id INT NOT NULL,
  counsellor_id INT DEFAULT NULL,
  appointment_date DATETIME NOT NULL,
  appointment_time TIME NOT NULL,
  duration_minutes INT DEFAULT 60,
  status ENUM('PENDING', 'APPROVED', 'DECLINED', 'COMPLETED', 'CANCELLED') DEFAULT 'PENDING',
  subject VARCHAR(255) NOT NULL,
  description TEXT,
  location VARCHAR(100),
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE CASCADE,
  FOREIGN KEY (counsellor_id) REFERENCES counsellors(id) ON DELETE SET NULL,
  INDEX idx_appointment_date (appointment_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create self_help_resources table for counsellor uploads
CREATE TABLE IF NOT EXISTS self_help_resources (
  id INT AUTO_INCREMENT PRIMARY KEY,
  counsellor_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  content TEXT NOT NULL,
  category VARCHAR(100),
  tags JSON,
  file_path VARCHAR(500),
  is_active TINYINT(1) DEFAULT 1,
  views_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (counsellor_id) REFERENCES counsellors(id) ON DELETE CASCADE,
  INDEX idx_category (category),
  INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create notifications table for system notifications
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_type ENUM('ADMIN', 'COUNSELLOR', 'LECTURER') NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type ENUM('INFO', 'SUCCESS', 'WARNING', 'ERROR') DEFAULT 'INFO',
  is_read TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id, user_type),
  INDEX idx_read_status (is_read),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create user_sessions table for better session management
CREATE TABLE IF NOT EXISTS user_sessions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_type ENUM('ADMIN', 'COUNSELLOR', 'LECTURER') NOT NULL,
  session_token VARCHAR(255) NOT NULL UNIQUE,
  ip_address VARCHAR(45),
  user_agent TEXT,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_token (session_token),
  INDEX idx_user (user_id, user_type),
  INDEX idx_expires (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create activity_logs table for audit trail
CREATE TABLE IF NOT EXISTS activity_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  user_type ENUM('ADMIN', 'COUNSELLOR', 'LECTURER') NOT NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50),
  entity_id INT,
  description TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user (user_id, user_type),
  INDEX idx_action (action),
  INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Update existing tables with better constraints and indexes

-- Add indexes to existing tables for better performance
ALTER TABLE counsellors 
ADD INDEX idx_specialization (specialization),
ADD INDEX idx_email (email);

ALTER TABLE lecturers 
ADD INDEX idx_faculty (faculty),
ADD INDEX idx_department (department),
ADD INDEX idx_email (email);

ALTER TABLE admins 
ADD INDEX idx_access_level (access_level),
ADD INDEX idx_email (email);

-- Add proper constraints to email_registry
ALTER TABLE email_registry
ADD CONSTRAINT check_user_type_id 
CHECK (
  (user_type = 'ADMIN' AND user_id > 0) OR
  (user_type = 'COUNSELLOR' AND user_id > 0) OR
  (user_type = 'LECTURER' AND user_id > 0)
);

-- Create triggers to maintain email_registry consistency
DELIMITER //

CREATE TRIGGER IF NOT EXISTS tr_admins_insert 
AFTER INSERT ON admins
FOR EACH ROW
BEGIN
  INSERT INTO email_registry (email, email_hash, user_type, user_id, first_name, last_name)
  VALUES (NEW.email, SHA2(NEW.email, 256), 'ADMIN', NEW.id, NEW.first_name, NEW.last_name)
  ON DUPLICATE KEY UPDATE
    user_id = NEW.id,
    first_name = NEW.first_name,
    last_name = NEW.last_name;
END//

CREATE TRIGGER IF NOT EXISTS tr_counsellors_insert 
AFTER INSERT ON counsellors
FOR EACH ROW
BEGIN
  INSERT INTO email_registry (email, email_hash, user_type, user_id, first_name, last_name)
  VALUES (NEW.email, SHA2(NEW.email, 256), 'COUNSELLOR', NEW.id, NEW.first_name, NEW.last_name)
  ON DUPLICATE KEY UPDATE
    user_id = NEW.id,
    first_name = NEW.first_name,
    last_name = NEW.last_name;
END//

CREATE TRIGGER IF NOT EXISTS tr_lecturers_insert 
AFTER INSERT ON lecturers
FOR EACH ROW
BEGIN
  INSERT INTO email_registry (email, email_hash, user_type, user_id, first_name, last_name)
  VALUES (NEW.email, SHA2(NEW.email, 256), 'LECTURER', NEW.id, NEW.first_name, NEW.last_name)
  ON DUPLICATE KEY UPDATE
    user_id = NEW.id,
    first_name = NEW.first_name,
    last_name = NEW.last_name;
END//

DELIMITER ;

-- Insert sample data for testing relationships

-- Insert sample appointments
INSERT IGNORE INTO appointments (lecturer_id, counsellor_id, appointment_date, appointment_time, subject, description, status)
VALUES 
  ((SELECT id FROM lecturers WHERE email = 'lecturer@kdu.ac.lk' LIMIT 1), 
   (SELECT id FROM counsellors WHERE email = 'counsellor@kdu.ac.lk' LIMIT 1), 
   '2025-10-16 10:00:00', '10:00:00', 'Academic Stress Management', 
   'Discussion about managing workload and stress during exam period', 'PENDING'),
   
  ((SELECT id FROM lecturers WHERE email = 'lecturer@kdu.ac.lk' LIMIT 1), 
   NULL, 
   '2025-10-17 14:00:00', '14:00:00', 'Career Guidance', 
   'Seeking advice on career path and professional development', 'PENDING');

-- Insert sample self-help resources
INSERT IGNORE INTO self_help_resources (counsellor_id, title, description, content, category)
VALUES 
  ((SELECT id FROM counsellors WHERE email = 'counsellor@kdu.ac.lk' LIMIT 1),
   'Stress Management Techniques',
   'Effective methods to manage academic stress',
   'Deep breathing exercises, time management tips, and relaxation techniques...',
   'Mental Health'),
   
  ((SELECT id FROM counsellors WHERE email = 'counsellor@kdu.ac.lk' LIMIT 1),
   'Study Tips for Better Performance',
   'Proven strategies to improve academic performance',
   'Active learning techniques, note-taking methods, and exam preparation strategies...',
   'Academic');

-- Create views for easy data access
CREATE OR REPLACE VIEW v_counselling_dashboard AS
SELECT 
  cs.id,
  cs.subject,
  cs.description,
  cs.status,
  cs.created_at,
  l.first_name as lecturer_first_name,
  l.last_name as lecturer_last_name,
  l.email as lecturer_email,
  l.faculty as lecturer_faculty,
  l.department as lecturer_department,
  c.first_name as counsellor_first_name,
  c.last_name as counsellor_last_name,
  c.email as counsellor_email,
  c.specialization as counsellor_specialization
FROM counselling_sessions cs
LEFT JOIN lecturers l ON cs.lecturer_id = l.id
LEFT JOIN counsellors c ON cs.counsellor_id = c.id
ORDER BY cs.created_at DESC;

CREATE OR REPLACE VIEW v_appointment_summary AS
SELECT 
  a.id,
  a.appointment_date,
  a.appointment_time,
  a.subject,
  a.status,
  CONCAT(l.first_name, ' ', l.last_name) as lecturer_name,
  l.email as lecturer_email,
  CONCAT(c.first_name, ' ', c.last_name) as counsellor_name,
  c.email as counsellor_email
FROM appointments a
LEFT JOIN lecturers l ON a.lecturer_id = l.id
LEFT JOIN counsellors c ON a.counsellor_id = c.id
ORDER BY a.appointment_date ASC;

-- Show relationship summary
SELECT 'Database relationships have been successfully created!' as Status;