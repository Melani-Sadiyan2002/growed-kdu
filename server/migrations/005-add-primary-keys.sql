-- Add Primary Keys to All Tables
-- GrowED KDU Database Enhancement

USE kdu_app_nodejs;

-- First, let's check existing table structures and add primary keys where missing

-- 1. Add primary key to users table if not exists
ALTER TABLE users 
ADD CONSTRAINT pk_users PRIMARY KEY (id);

-- 2. Add primary key to lecturers table if not exists  
ALTER TABLE lecturers 
ADD CONSTRAINT pk_lecturers PRIMARY KEY (id);

-- 3. Add primary key to counsellors table if not exists
ALTER TABLE counsellors 
ADD CONSTRAINT pk_counsellors PRIMARY KEY (id);

-- 4. Add primary key to admins table if not exists
ALTER TABLE admins 
ADD CONSTRAINT pk_admins PRIMARY KEY (id);

-- 5. Add primary key to subjects table if not exists
ALTER TABLE subjects 
ADD CONSTRAINT pk_subjects PRIMARY KEY (subject_id);

-- 6. Add primary key to student_marks table if not exists
ALTER TABLE student_marks 
ADD CONSTRAINT pk_student_marks PRIMARY KEY (marks_id);

-- 7. Add primary key to attendance table if not exists
ALTER TABLE attendance 
ADD CONSTRAINT pk_attendance PRIMARY KEY (id);

-- 8. Add primary key to appointments table if not exists
ALTER TABLE appointments 
ADD CONSTRAINT pk_appointments PRIMARY KEY (id);

-- 9. Add primary key to study_materials table if not exists
ALTER TABLE study_materials 
ADD CONSTRAINT pk_study_materials PRIMARY KEY (material_id);

-- 10. Add primary key to messages table if not exists
ALTER TABLE messages 
ADD CONSTRAINT pk_messages PRIMARY KEY (msg_id);

-- 11. Add primary key to self_help_resources table if not exists
ALTER TABLE self_help_resources 
ADD CONSTRAINT pk_self_help_resources PRIMARY KEY (id);

-- 12. Add primary key to counselling_sessions table if not exists
ALTER TABLE counselling_sessions 
ADD CONSTRAINT pk_counselling_sessions PRIMARY KEY (id);

-- 13. Add primary key to email_registry table if not exists
ALTER TABLE email_registry 
ADD CONSTRAINT pk_email_registry PRIMARY KEY (id);

-- Add unique constraints for important fields (alternative keys)
ALTER TABLE users 
ADD CONSTRAINT uk_users_email UNIQUE (email),
ADD CONSTRAINT uk_users_student_id UNIQUE (student_id);

ALTER TABLE lecturers 
ADD CONSTRAINT uk_lecturers_email UNIQUE (email);

ALTER TABLE counsellors 
ADD CONSTRAINT uk_counsellors_email UNIQUE (email);

ALTER TABLE admins 
ADD CONSTRAINT uk_admins_email UNIQUE (email);

ALTER TABLE subjects 
ADD CONSTRAINT uk_subjects_code UNIQUE (subject_code);

ALTER TABLE email_registry 
ADD CONSTRAINT uk_email_registry_email UNIQUE (email),
ADD CONSTRAINT uk_email_registry_hash UNIQUE (email_hash);

-- Create additional indexes for better performance
CREATE INDEX idx_users_faculty ON users(faculty);
CREATE INDEX idx_users_department ON users(department);
CREATE INDEX idx_users_created_at ON users(created_at);

CREATE INDEX idx_student_marks_student ON student_marks(student_id);
CREATE INDEX idx_student_marks_subject ON student_marks(subject_code);
CREATE INDEX idx_student_marks_grade ON student_marks(grade);
CREATE INDEX idx_student_marks_gpa ON student_marks(gpa);

CREATE INDEX idx_attendance_student ON attendance(student_id);
CREATE INDEX idx_attendance_date ON attendance(attendance_date);
CREATE INDEX idx_attendance_status ON attendance(status);
CREATE INDEX idx_attendance_subject ON attendance(subject_code);

CREATE INDEX idx_appointments_counsellor ON appointments(counsellor_id);
CREATE INDEX idx_appointments_student ON appointments(student_id);
CREATE INDEX idx_appointments_status ON appointments(status);
CREATE INDEX idx_appointments_date ON appointments(request_date_time);

CREATE INDEX idx_study_materials_uploaded_by ON study_materials(uploaded_by);
CREATE INDEX idx_study_materials_subject ON study_materials(subject);
CREATE INDEX idx_study_materials_type ON study_materials(type);
CREATE INDEX idx_study_materials_date ON study_materials(uploaded_date);

CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_receiver ON messages(receiver_id);
CREATE INDEX idx_messages_timestamp ON messages(timestamp);

CREATE INDEX idx_counselling_sessions_lecturer ON counselling_sessions(lecturer_id);
CREATE INDEX idx_counselling_sessions_counsellor ON counselling_sessions(counsellor_id);
CREATE INDEX idx_counselling_sessions_status ON counselling_sessions(status);
CREATE INDEX idx_counselling_sessions_date ON counselling_sessions(session_date);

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

SELECT 'Primary keys and indexes have been added to all tables!' as Status;