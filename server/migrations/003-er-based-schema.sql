-- Comprehensive Database Schema Based on ER Diagram
-- GrowED KDU University Management System

USE kdu_app_nodejs;

-- Drop existing tables to recreate with proper ER relationships
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS self_help_resources;
DROP TABLE IF EXISTS counselling_sessions;
DROP TABLE IF EXISTS email_verifications;
DROP TABLE IF EXISTS email_registry;

-- 1. USER TABLE (Central entity)
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id VARCHAR(50) UNIQUE,
  firstname VARCHAR(100) NOT NULL,
  lastname VARCHAR(100) NOT NULL,
  name VARCHAR(200) GENERATED ALWAYS AS (CONCAT(firstname, ' ', lastname)) STORED,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(20),
  password VARCHAR(255) NOT NULL,
  faculty VARCHAR(100),
  department VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_student_id (student_id),
  INDEX idx_email (email),
  INDEX idx_faculty (faculty)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. LECTURERS TABLE
CREATE TABLE IF NOT EXISTS lecturers (
  lec_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  material_id INT,
  subject VARCHAR(150),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_subject (subject)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. COUNSELLORS TABLE
CREATE TABLE IF NOT EXISTS counsellors (
  counsellor_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  counsellor_notes TEXT,
  student_notes TEXT,
  status ENUM('AVAILABLE', 'BUSY', 'OFFLINE') DEFAULT 'AVAILABLE',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. ADMINS TABLE
CREATE TABLE IF NOT EXISTS admins (
  admin_id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SUBJECTS TABLE
CREATE TABLE IF NOT EXISTS subjects (
  subject_id INT AUTO_INCREMENT PRIMARY KEY,
  subject_name VARCHAR(150) NOT NULL,
  subject_code VARCHAR(50) UNIQUE,
  credits INT DEFAULT 3,
  semester VARCHAR(20),
  created_by INT,
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_subject_code (subject_code),
  INDEX idx_semester (semester)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. STUDENT_MARKS TABLE
CREATE TABLE IF NOT EXISTS student_marks (
  marks_id INT AUTO_INCREMENT PRIMARY KEY,
  index_number VARCHAR(50) NOT NULL,
  student_id INT NOT NULL,
  subject_code VARCHAR(50) NOT NULL,
  grade CHAR(2),
  marks DECIMAL(5,2),
  gpa DECIMAL(3,2),
  student_email VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_code) REFERENCES subjects(subject_code) ON DELETE CASCADE,
  INDEX idx_student_id (student_id),
  INDEX idx_subject_code (subject_code),
  INDEX idx_grade (grade)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. ATTENDANCE TABLE
CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  student_id INT NOT NULL,
  month CHAR(2) NOT NULL,
  percentage DECIMAL(5,2) NOT NULL,
  attendance_date DATE NOT NULL,
  status ENUM('PRESENT', 'ABSENT', 'LATE') DEFAULT 'PRESENT',
  subject_code VARCHAR(50),
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_code) REFERENCES subjects(subject_code) ON DELETE SET NULL,
  INDEX idx_student_id (student_id),
  INDEX idx_date (attendance_date),
  INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. APPOINTMENTS TABLE
CREATE TABLE IF NOT EXISTS appointments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  counsellor_id INT NOT NULL,
  student_id INT NOT NULL,
  request_date_time DATETIME NOT NULL,
  status ENUM('PENDING', 'APPROVED', 'DECLINED', 'COMPLETED') DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (counsellor_id) REFERENCES counsellors(counsellor_id) ON DELETE CASCADE,
  FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_counsellor (counsellor_id),
  INDEX idx_student (student_id),
  INDEX idx_status (status),
  INDEX idx_request_date (request_date_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. MESSAGES TABLE
CREATE TABLE IF NOT EXISTS messages (
  msg_id INT AUTO_INCREMENT PRIMARY KEY,
  sender_id INT NOT NULL,
  receiver_id INT NOT NULL,
  content TEXT NOT NULL,
  is_anonymous BOOLEAN DEFAULT FALSE,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  received_id INT,
  INDEX idx_sender (sender_id),
  INDEX idx_receiver (receiver_id),
  INDEX idx_timestamp (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. STUDY_MATERIALS TABLE
CREATE TABLE IF NOT EXISTS study_materials (
  material_id INT AUTO_INCREMENT PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  subject VARCHAR(150),
  uploaded_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  uploaded_by INT,
  file_path VARCHAR(500),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  FOREIGN KEY (uploaded_by) REFERENCES lecturers(lec_id) ON DELETE SET NULL,
  INDEX idx_subject (subject),
  INDEX idx_type (type),
  INDEX idx_uploaded_by (uploaded_by)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. USER_SUBJECT_VIEWS (Many-to-Many relationship)
CREATE TABLE IF NOT EXISTS user_subject_views (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subject_id INT NOT NULL,
  user_subject VARCHAR(150),
  grade VARCHAR(10),
  marks DECIMAL(5,2),
  is_repeat BOOLEAN DEFAULT FALSE,
  view_count INT DEFAULT 0,
  last_viewed TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_subject (user_id, subject_id),
  INDEX idx_user_id (user_id),
  INDEX idx_subject_id (subject_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. LECTURER_SUBJECT_UPLOADS (Many-to-Many relationship)
CREATE TABLE IF NOT EXISTS lecturer_subject_uploads (
  id INT AUTO_INCREMENT PRIMARY KEY,
  lecturer_id INT NOT NULL,
  subject_id INT NOT NULL,
  material_id INT,
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lecturer_id) REFERENCES lecturers(lec_id) ON DELETE CASCADE,
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id) ON DELETE CASCADE,
  FOREIGN KEY (material_id) REFERENCES study_materials(material_id) ON DELETE CASCADE,
  INDEX idx_lecturer_id (lecturer_id),
  INDEX idx_subject_id (subject_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add foreign key constraints that were missing
ALTER TABLE study_materials 
ADD CONSTRAINT fk_material_lecturer 
FOREIGN KEY (uploaded_by) REFERENCES lecturers(lec_id) ON DELETE SET NULL;

-- Create comprehensive views for data access
CREATE OR REPLACE VIEW v_student_dashboard AS
SELECT 
  u.id,
  u.student_id,
  u.name,
  u.email,
  u.faculty,
  u.department,
  AVG(sm.gpa) as overall_gpa,
  AVG(a.percentage) as attendance_percentage,
  COUNT(DISTINCT ap.id) as pending_appointments
FROM users u
LEFT JOIN student_marks sm ON u.id = sm.student_id
LEFT JOIN attendance a ON u.id = a.student_id
LEFT JOIN appointments ap ON u.id = ap.student_id AND ap.status = 'PENDING'
GROUP BY u.id, u.student_id, u.name, u.email, u.faculty, u.department;

CREATE OR REPLACE VIEW v_counsellor_appointments AS
SELECT 
  ap.id,
  ap.request_date_time,
  ap.status,
  ap.notes,
  u.name as student_name,
  u.student_id,
  u.email as student_email,
  u.faculty,
  c.name as counsellor_name
FROM appointments ap
JOIN users u ON ap.student_id = u.id
JOIN counsellors c ON ap.counsellor_id = c.counsellor_id
ORDER BY ap.request_date_time DESC;

CREATE OR REPLACE VIEW v_lecturer_subjects AS
SELECT 
  l.lec_id,
  l.name as lecturer_name,
  s.subject_id,
  s.subject_name,
  s.subject_code,
  COUNT(DISTINCT lsu.material_id) as materials_count
FROM lecturers l
LEFT JOIN lecturer_subject_uploads lsu ON l.lec_id = lsu.lecturer_id
LEFT JOIN subjects s ON lsu.subject_id = s.subject_id
GROUP BY l.lec_id, l.name, s.subject_id, s.subject_name, s.subject_code;

-- Insert sample data matching ER diagram structure

-- Sample Users (Students)
INSERT IGNORE INTO users (student_id, firstname, lastname, email, phone_number, faculty, department, password)
VALUES 
  ('MEL2024001', 'Melani', 'Sadiyan', 'melani.sadiyan@students.kdu.ac.lk', '+94771234567', 'FOC', 'IT', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu'),
  ('DMS2024004', 'Pasindu', 'Adikari', 'pasindu.adikari@students.kdu.ac.lk', '+94771234568', 'FOC', 'Data Science', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu'),
  ('CSE2024007', 'Kavitha', 'Fernando', 'kavitha.fernando@students.kdu.ac.lk', '+94771234569', 'FOC', 'Computer Science', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu');

-- Sample Lecturers
INSERT IGNORE INTO lecturers (name, email, password, subject)
VALUES 
  ('Dr. Sarah Johnson', 'sarah.johnson@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'Software Engineering'),
  ('Prof. Michael Chen', 'michael.chen@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'Database Systems'),
  ('Dr. Priya Sharma', 'priya.sharma@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'Data Structures');

-- Sample Counsellors
INSERT IGNORE INTO counsellors (name, email, password, counsellor_notes, status)
VALUES 
  ('John Smith', 'john.smith@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'Specializes in academic stress management', 'AVAILABLE'),
  ('Dr. Lisa Wong', 'lisa.wong@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'Career counseling and guidance', 'AVAILABLE');

-- Sample Admins
INSERT IGNORE INTO admins (name, email, password)
VALUES 
  ('Admin User', 'admin@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu'),
  ('System Administrator', 'sysadmin@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu');

-- Sample Subjects
INSERT IGNORE INTO subjects (subject_name, subject_code, credits, semester)
VALUES 
  ('Software Engineering', 'SE101', 4, 'Semester 1'),
  ('Database Management Systems', 'DBMS201', 3, 'Semester 2'),
  ('Data Structures and Algorithms', 'DSA101', 4, 'Semester 1'),
  ('Web Development', 'WEB201', 3, 'Semester 2'),
  ('Machine Learning', 'ML301', 4, 'Semester 3');

-- Sample Student Marks
INSERT IGNORE INTO student_marks (index_number, student_id, subject_code, grade, marks, gpa, student_email)
VALUES 
  ('MEL***00001', (SELECT id FROM users WHERE student_id = 'MEL2024001'), 'SE101', 'A-', 78.50, 3.70, 'melani.sadiyan@students.kdu.ac.lk'),
  ('MEL***00001', (SELECT id FROM users WHERE student_id = 'MEL2024001'), 'DSA101', 'B+', 72.00, 3.30, 'melani.sadiyan@students.kdu.ac.lk'),
  ('DMS***00004', (SELECT id FROM users WHERE student_id = 'DMS2024004'), 'DBMS201', 'A', 85.25, 4.00, 'pasindu.adikari@students.kdu.ac.lk'),
  ('DMS***00004', (SELECT id FROM users WHERE student_id = 'DMS2024004'), 'ML301', 'B', 68.75, 3.00, 'pasindu.adikari@students.kdu.ac.lk');

-- Sample Attendance
INSERT IGNORE INTO attendance (student_id, month, percentage, attendance_date, status, subject_code)
VALUES 
  ((SELECT id FROM users WHERE student_id = 'MEL2024001'), '10', 88.50, '2025-10-15', 'PRESENT', 'SE101'),
  ((SELECT id FROM users WHERE student_id = 'MEL2024001'), '10', 92.00, '2025-10-14', 'PRESENT', 'DSA101'),
  ((SELECT id FROM users WHERE student_id = 'DMS2024004'), '10', 85.75, '2025-10-15', 'PRESENT', 'DBMS201'),
  ((SELECT id FROM users WHERE student_id = 'DMS2024004'), '10', 90.00, '2025-10-13', 'LATE', 'ML301');

-- Sample Appointments
INSERT IGNORE INTO appointments (counsellor_id, student_id, request_date_time, status, notes)
VALUES 
  ((SELECT counsellor_id FROM counsellors WHERE email = 'john.smith@kdu.ac.lk'), 
   (SELECT id FROM users WHERE student_id = 'MEL2024001'), 
   '2025-10-16 10:00:00', 'PENDING', 'Student requesting help with academic stress management'),
  ((SELECT counsellor_id FROM counsellors WHERE email = 'lisa.wong@kdu.ac.lk'), 
   (SELECT id FROM users WHERE student_id = 'DMS2024004'), 
   '2025-10-17 14:00:00', 'PENDING', 'Career guidance consultation requested');

-- Sample Study Materials
INSERT IGNORE INTO study_materials (type, subject, title, description, uploaded_by)
VALUES 
  ('PDF', 'Software Engineering', 'SE101 - Lecture Notes Week 1', 'Introduction to Software Engineering principles', 
   (SELECT lec_id FROM lecturers WHERE email = 'sarah.johnson@kdu.ac.lk')),
  ('Video', 'Database Systems', 'DBMS201 - SQL Tutorial', 'Comprehensive SQL tutorial for beginners', 
   (SELECT lec_id FROM lecturers WHERE email = 'michael.chen@kdu.ac.lk'));

SELECT 'Comprehensive ER-based database schema created successfully!' as Status;