-- Alternative Database Design WITHOUT Primary/Foreign Keys
-- GrowED KDU System - Application-Level Relationships

USE kdu_app_nodejs;

-- Drop existing tables to demonstrate keyless approach
DROP TABLE IF EXISTS student_marks;
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS appointments;
DROP TABLE IF EXISTS subjects;
DROP TABLE IF EXISTS users;

-- 1. Students table (no primary key)
CREATE TABLE students (
  student_id VARCHAR(50),  -- Manual identifier
  student_index VARCHAR(50),
  firstname VARCHAR(100),
  lastname VARCHAR(100),
  email VARCHAR(255),
  phone VARCHAR(20),
  faculty VARCHAR(100),
  department VARCHAR(100),
  password_hash VARCHAR(255),
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Subjects table (no primary key)
CREATE TABLE subjects (
  subject_code VARCHAR(50),  -- Manual identifier
  subject_name VARCHAR(150),
  credits INT,
  semester VARCHAR(20),
  lecturer_email VARCHAR(255)  -- Manual reference to lecturer
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Grades table (relationships through application logic)
CREATE TABLE grades (
  grade_id VARCHAR(50),      -- Manual identifier
  student_ref VARCHAR(50),   -- Reference to students.student_id
  subject_ref VARCHAR(50),   -- Reference to subjects.subject_code  
  grade_letter CHAR(2),
  marks DECIMAL(5,2),
  gpa DECIMAL(3,2),
  semester VARCHAR(20),
  grade_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Attendance table (manual relationships)
CREATE TABLE attendance (
  attendance_id VARCHAR(50),  -- Manual identifier
  student_ref VARCHAR(50),    -- Reference to students.student_id
  subject_ref VARCHAR(50),    -- Reference to subjects.subject_code
  date_recorded DATE,
  status ENUM('PRESENT', 'ABSENT', 'LATE'),
  month_percentage DECIMAL(5,2)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Counsellors table
CREATE TABLE counsellors (
  counsellor_email VARCHAR(255),  -- Manual identifier
  counsellor_name VARCHAR(200),
  specialization VARCHAR(150),
  status VARCHAR(20) DEFAULT 'AVAILABLE',
  password_hash VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Counselling appointments (manual relationships)
CREATE TABLE counselling_requests (
  request_id VARCHAR(50),         -- Manual identifier
  student_ref VARCHAR(50),        -- Reference to students.student_id
  counsellor_ref VARCHAR(255),    -- Reference to counsellors.counsellor_email
  request_date DATETIME,
  status VARCHAR(20) DEFAULT 'PENDING',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Messages table (manual relationships)
CREATE TABLE messages (
  message_id VARCHAR(50),
  sender_ref VARCHAR(255),        -- Could be student_id or counsellor_email
  sender_type VARCHAR(20),        -- 'STUDENT', 'COUNSELLOR', 'ADMIN'
  receiver_ref VARCHAR(255),
  receiver_type VARCHAR(20),
  content TEXT,
  sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_read BOOLEAN DEFAULT FALSE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Insert sample data (no key constraints to worry about)
INSERT INTO students VALUES 
('MEL2024001', 'MEL***00001', 'Melani', 'Sadiyan', 'melani@students.kdu.ac.lk', '+94771234567', 'FOC', 'IT', 'hashed_password', NOW()),
('DMS2024004', 'DMS***00004', 'Pasindu', 'Adikari', 'pasindu@students.kdu.ac.lk', '+94771234568', 'FOC', 'Data Science', 'hashed_password', NOW()),
('CSE2024007', 'CSE***00007', 'Kavitha', 'Fernando', 'kavitha@students.kdu.ac.lk', '+94771234569', 'FOC', 'Computer Science', 'hashed_password', NOW());

INSERT INTO subjects VALUES 
('SE101', 'Software Engineering', 4, 'Semester 1', 'sarah.johnson@kdu.ac.lk'),
('DBMS201', 'Database Management Systems', 3, 'Semester 2', 'michael.chen@kdu.ac.lk'),
('DSA101', 'Data Structures', 4, 'Semester 1', 'priya.sharma@kdu.ac.lk');

INSERT INTO grades VALUES 
('GRD001', 'MEL2024001', 'SE101', 'A-', 78.50, 3.70, 'Semester 1', NOW()),
('GRD002', 'MEL2024001', 'DSA101', 'B+', 72.00, 3.30, 'Semester 1', NOW()),
('GRD003', 'DMS2024004', 'DBMS201', 'A', 85.25, 4.00, 'Semester 2', NOW());

INSERT INTO attendance VALUES 
('ATT001', 'MEL2024001', 'SE101', '2025-10-15', 'PRESENT', 88.50),
('ATT002', 'MEL2024001', 'DSA101', '2025-10-15', 'PRESENT', 92.00),
('ATT003', 'DMS2024004', 'DBMS201', '2025-10-15', 'LATE', 85.75);

INSERT INTO counsellors VALUES 
('john.smith@kdu.ac.lk', 'John Smith', 'Academic Stress Management', 'AVAILABLE', 'hashed_password'),
('lisa.wong@kdu.ac.lk', 'Dr. Lisa Wong', 'Career Counseling', 'AVAILABLE', 'hashed_password');

INSERT INTO counselling_requests VALUES 
('REQ001', 'MEL2024001', 'john.smith@kdu.ac.lk', '2025-10-16 10:00:00', 'PENDING', 'Academic stress management help needed', NOW()),
('REQ002', 'DMS2024004', 'lisa.wong@kdu.ac.lk', '2025-10-17 14:00:00', 'PENDING', 'Career guidance consultation', NOW());

-- Application-level relationship queries (since no foreign keys exist)

-- Get student with their grades (manual JOIN)
SELECT 
    s.student_id,
    s.firstname,
    s.lastname,
    s.email,
    g.subject_ref,
    g.grade_letter,
    g.marks,
    g.gpa
FROM students s, grades g
WHERE s.student_id = g.student_ref
AND s.student_id = 'MEL2024001';

-- Get student appointments with counsellor details (manual JOIN)
SELECT 
    cr.request_id,
    s.firstname AS student_name,
    s.student_id,
    c.counsellor_name,
    cr.request_date,
    cr.status,
    cr.notes
FROM counselling_requests cr, students s, counsellors c
WHERE cr.student_ref = s.student_id 
AND cr.counsellor_ref = c.counsellor_email
AND cr.status = 'PENDING';

-- Get attendance summary (manual aggregation)
SELECT 
    s.student_id,
    s.firstname,
    s.lastname,
    AVG(a.month_percentage) as avg_attendance
FROM students s, attendance a
WHERE s.student_id = a.student_ref
GROUP BY s.student_id, s.firstname, s.lastname;

SELECT 'Keyless relationship system created - all relationships managed by application!' as Status;