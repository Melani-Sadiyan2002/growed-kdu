-- Complete Database Schema with Primary Keys
-- GrowED KDU Comprehensive Migration

USE kdu_app_nodejs;

-- Drop and recreate all tables with proper primary keys and relationships

-- 1. Users table (main user entity)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    student_id VARCHAR(50) UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('STUDENT', 'LECTURER', 'COUNSELLOR', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
    faculty VARCHAR(100),
    department VARCHAR(100),
    year_of_study INT,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email),
    INDEX idx_users_student_id (student_id),
    INDEX idx_users_role (role),
    INDEX idx_users_faculty (faculty),
    INDEX idx_users_department (department)
);

-- 2. Lecturers table
CREATE TABLE IF NOT EXISTS lecturers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    lec_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    department VARCHAR(100),
    faculty VARCHAR(100),
    specialization VARCHAR(200),
    office_location VARCHAR(100),
    phone VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_lecturers_email (email),
    INDEX idx_lecturers_department (department),
    INDEX idx_lecturers_lec_id (lec_id)
);

-- 3. Counsellors table
CREATE TABLE IF NOT EXISTS counsellors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    counsellor_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    specialization VARCHAR(200),
    office_location VARCHAR(100),
    phone VARCHAR(20),
    availability_schedule JSON,
    max_appointments_per_day INT DEFAULT 10,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_counsellors_email (email),
    INDEX idx_counsellors_counsellor_id (counsellor_id)
);

-- 4. Admins table
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    admin_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    department VARCHAR(100),
    access_level ENUM('SUPER', 'DEPARTMENT', 'FACULTY') DEFAULT 'DEPARTMENT',
    permissions JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_admins_email (email),
    INDEX idx_admins_admin_id (admin_id)
);

-- 5. Subjects table
CREATE TABLE IF NOT EXISTS subjects (
    subject_id INT AUTO_INCREMENT PRIMARY KEY,
    subject_code VARCHAR(20) UNIQUE NOT NULL,
    subject_name VARCHAR(200) NOT NULL,
    credits INT DEFAULT 3,
    semester INT,
    year_level INT,
    department VARCHAR(100),
    faculty VARCHAR(100),
    lecturer_id INT,
    description TEXT,
    prerequisites VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE SET NULL,
    INDEX idx_subjects_code (subject_code),
    INDEX idx_subjects_department (department),
    INDEX idx_subjects_lecturer (lecturer_id)
);

-- 6. Student marks table
CREATE TABLE IF NOT EXISTS student_marks (
    marks_id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    subject_code VARCHAR(20) NOT NULL,
    subject_name VARCHAR(200),
    assignment_name VARCHAR(200),
    marks_obtained DECIMAL(5,2),
    total_marks DECIMAL(5,2),
    percentage DECIMAL(5,2),
    grade VARCHAR(5),
    gpa DECIMAL(3,2),
    semester INT,
    academic_year VARCHAR(10),
    exam_type ENUM('ASSIGNMENT', 'QUIZ', 'MIDTERM', 'FINAL', 'PROJECT') DEFAULT 'ASSIGNMENT',
    submitted_date DATE,
    graded_date DATE,
    lecturer_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE SET NULL,
    INDEX idx_student_marks_student (student_id),
    INDEX idx_student_marks_subject (subject_code),
    INDEX idx_student_marks_grade (grade),
    INDEX idx_student_marks_gpa (gpa)
);

-- 7. Attendance table
CREATE TABLE IF NOT EXISTS attendance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    subject_code VARCHAR(20) NOT NULL,
    lecturer_id INT,
    attendance_date DATE NOT NULL,
    status ENUM('PRESENT', 'ABSENT', 'LATE', 'EXCUSED') NOT NULL,
    session_type ENUM('LECTURE', 'LAB', 'TUTORIAL', 'EXAM') DEFAULT 'LECTURE',
    session_duration_minutes INT DEFAULT 60,
    notes TEXT,
    marked_by INT,
    marked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE SET NULL,
    INDEX idx_attendance_student (student_id),
    INDEX idx_attendance_date (attendance_date),
    INDEX idx_attendance_status (status),
    INDEX idx_attendance_subject (subject_code)
);

-- 8. Appointments table
CREATE TABLE IF NOT EXISTS appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    counsellor_id INT NOT NULL,
    appointment_type ENUM('ACADEMIC', 'PERSONAL', 'CAREER', 'MENTAL_HEALTH') DEFAULT 'ACADEMIC',
    status ENUM('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED') DEFAULT 'PENDING',
    request_date_time DATETIME NOT NULL,
    scheduled_date_time DATETIME,
    duration_minutes INT DEFAULT 30,
    reason TEXT,
    notes TEXT,
    outcome_summary TEXT,
    follow_up_required BOOLEAN DEFAULT FALSE,
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') DEFAULT 'MEDIUM',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (counsellor_id) REFERENCES counsellors(id) ON DELETE CASCADE,
    INDEX idx_appointments_counsellor (counsellor_id),
    INDEX idx_appointments_student (student_id),
    INDEX idx_appointments_status (status),
    INDEX idx_appointments_date (request_date_time)
);

-- 9. Study materials table
CREATE TABLE IF NOT EXISTS study_materials (
    material_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    file_path VARCHAR(500),
    file_name VARCHAR(255),
    file_size_bytes BIGINT,
    file_type VARCHAR(50),
    subject VARCHAR(100),
    subject_code VARCHAR(20),
    category ENUM('LECTURE_NOTES', 'ASSIGNMENT', 'PAST_PAPERS', 'REFERENCE', 'LAB_MANUAL') DEFAULT 'LECTURE_NOTES',
    type ENUM('PDF', 'DOC', 'PPT', 'VIDEO', 'AUDIO', 'ZIP', 'OTHER') DEFAULT 'PDF',
    uploaded_by INT,
    uploaded_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    download_count INT DEFAULT 0,
    is_public BOOLEAN DEFAULT TRUE,
    tags VARCHAR(500),
    version VARCHAR(10) DEFAULT '1.0',
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_study_materials_uploaded_by (uploaded_by),
    INDEX idx_study_materials_subject (subject_code),
    INDEX idx_study_materials_type (type),
    INDEX idx_study_materials_date (uploaded_date)
);

-- 10. Messages table
CREATE TABLE IF NOT EXISTS messages (
    msg_id INT AUTO_INCREMENT PRIMARY KEY,
    sender_id INT NOT NULL,
    receiver_id INT NOT NULL,
    message_type ENUM('TEXT', 'FILE', 'NOTIFICATION', 'APPOINTMENT') DEFAULT 'TEXT',
    subject VARCHAR(200),
    content TEXT NOT NULL,
    file_attachment VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    priority ENUM('LOW', 'NORMAL', 'HIGH', 'URGENT') DEFAULT 'NORMAL',
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP NULL,
    reply_to_msg_id INT,
    conversation_thread VARCHAR(100),
    FOREIGN KEY (sender_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (receiver_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (reply_to_msg_id) REFERENCES messages(msg_id) ON DELETE SET NULL,
    INDEX idx_messages_sender (sender_id),
    INDEX idx_messages_receiver (receiver_id),
    INDEX idx_messages_timestamp (timestamp),
    INDEX idx_messages_conversation (conversation_thread)
);

-- 11. Self-help resources table
CREATE TABLE IF NOT EXISTS self_help_resources (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(300) NOT NULL,
    description TEXT,
    category ENUM('STRESS_MANAGEMENT', 'STUDY_SKILLS', 'TIME_MANAGEMENT', 'MENTAL_HEALTH', 'CAREER_GUIDANCE') DEFAULT 'STUDY_SKILLS',
    resource_type ENUM('ARTICLE', 'VIDEO', 'AUDIO', 'WORKSHEET', 'QUIZ', 'CHECKLIST') DEFAULT 'ARTICLE',
    content_url VARCHAR(500),
    file_path VARCHAR(500),
    difficulty_level ENUM('BEGINNER', 'INTERMEDIATE', 'ADVANCED') DEFAULT 'BEGINNER',
    estimated_time_minutes INT DEFAULT 15,
    views_count INT DEFAULT 0,
    rating DECIMAL(3,2) DEFAULT 0.00,
    tags VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_resources_category (category),
    INDEX idx_resources_type (resource_type),
    INDEX idx_resources_rating (rating)
);

-- 12. Counselling sessions table
CREATE TABLE IF NOT EXISTS counselling_sessions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    counsellor_id INT NOT NULL,
    lecturer_id INT,
    session_type ENUM('INDIVIDUAL', 'GROUP', 'FAMILY', 'CRISIS') DEFAULT 'INDIVIDUAL',
    session_focus ENUM('ACADEMIC', 'PERSONAL', 'CAREER', 'MENTAL_HEALTH', 'FAMILY') DEFAULT 'ACADEMIC',
    session_date DATETIME NOT NULL,
    duration_minutes INT DEFAULT 45,
    status ENUM('SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW') DEFAULT 'SCHEDULED',
    session_notes TEXT,
    goals_set TEXT,
    outcomes TEXT,
    follow_up_actions TEXT,
    next_session_date DATETIME,
    satisfaction_rating INT CHECK (satisfaction_rating BETWEEN 1 AND 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (counsellor_id) REFERENCES counsellors(id) ON DELETE CASCADE,
    FOREIGN KEY (lecturer_id) REFERENCES lecturers(id) ON DELETE SET NULL,
    INDEX idx_counselling_sessions_student (student_id),
    INDEX idx_counselling_sessions_counsellor (counsellor_id),
    INDEX idx_counselling_sessions_lecturer (lecturer_id),
    INDEX idx_counselling_sessions_status (status),
    INDEX idx_counselling_sessions_date (session_date)
);

-- 13. Email registry table (for duplicate prevention)
CREATE TABLE IF NOT EXISTS email_registry (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    email_hash VARCHAR(64) UNIQUE NOT NULL,
    registration_count INT DEFAULT 1,
    first_registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    last_attempt_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_blocked BOOLEAN DEFAULT FALSE,
    blocked_reason VARCHAR(255),
    INDEX idx_email_registry_email (email),
    INDEX idx_email_registry_hash (email_hash)
);

-- Insert sample data
INSERT IGNORE INTO counsellors (counsellor_id, name, email, specialization, office_location, phone) VALUES
('COUNS001', 'Dr. Sarah Johnson', 'sarah.johnson@kdu.ac.lk', 'Academic Counselling', 'Building A, Room 201', '+94771234567'),
('COUNS002', 'Mr. Michael Chen', 'michael.chen@kdu.ac.lk', 'Career Guidance', 'Building B, Room 105', '+94771234568'),
('COUNS003', 'Ms. Priya Patel', 'priya.patel@kdu.ac.lk', 'Mental Health Support', 'Building C, Room 302', '+94771234569');

INSERT IGNORE INTO lecturers (lec_id, name, email, department, faculty, specialization, office_location, phone) VALUES
('LEC001', 'Prof. David Wilson', 'david.wilson@kdu.ac.lk', 'Computer Science', 'Engineering', 'Software Engineering', 'Building D, Room 401', '+94771234570'),
('LEC002', 'Dr. Lisa Anderson', 'lisa.anderson@kdu.ac.lk', 'Mathematics', 'Science', 'Applied Mathematics', 'Building E, Room 205', '+94771234571'),
('LEC003', 'Mr. John Smith', 'john.smith@kdu.ac.lk', 'Business Studies', 'Business', 'Marketing', 'Building F, Room 103', '+94771234572');

INSERT IGNORE INTO subjects (subject_code, subject_name, credits, semester, year_level, department, faculty, lecturer_id) VALUES
('CS101', 'Introduction to Programming', 3, 1, 1, 'Computer Science', 'Engineering', 1),
('MATH201', 'Calculus II', 4, 2, 2, 'Mathematics', 'Science', 2),
('BUS301', 'Marketing Principles', 3, 1, 3, 'Business Studies', 'Business', 3);

-- Sample appointments
INSERT IGNORE INTO appointments (student_id, counsellor_id, appointment_type, status, request_date_time, scheduled_date_time, reason) VALUES
(2, 1, 'ACADEMIC', 'CONFIRMED', '2024-01-15 09:00:00', '2024-01-16 10:00:00', 'Need help with study planning'),
(2, 2, 'CAREER', 'PENDING', '2024-01-15 14:00:00', '2024-01-17 14:00:00', 'Career guidance for future job prospects'),
(2, 3, 'PERSONAL', 'COMPLETED', '2024-01-10 11:00:00', '2024-01-12 15:00:00', 'Stress management techniques');

SELECT 'All tables created successfully with primary keys!' as Status;

-- Show all tables with their primary keys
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
ORDER BY TABLE_NAME, ORDINAL_POSITION;