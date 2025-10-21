# GrowED KDU Database Structure with Primary Keys

## 📊 Database: `kdu_app_nodejs`

### Connection Details for MySQL Workbench:
- **Host:** 127.0.0.1 (localhost)
- **Port:** 3306
- **Username:** root
- **Password:** (your MySQL root password)
- **Database:** kdu_app_nodejs

---

## 🔑 Tables with Primary Keys (15 total)

### 1. **users** 
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Main user entity for students, lecturers, counsellors, admins
- **Key Fields:** email, student_id, role, faculty, department

### 2. **admins**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)  
- **Purpose:** Administrative staff accounts
- **Key Fields:** admin_id, email, access_level, department

### 3. **counsellors**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Counsellor staff profiles
- **Key Fields:** counsellor_id, email, specialization, office_location

### 4. **lecturers**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Academic staff profiles
- **Key Fields:** lec_id, email, department, faculty, specialization

### 5. **subjects**
- **Primary Key:** `subject_id` (INT, AUTO_INCREMENT)
- **Purpose:** Academic subjects and courses
- **Key Fields:** subject_code, subject_name, credits, department

### 6. **student_marks**
- **Primary Key:** `marks_id` (INT, AUTO_INCREMENT)
- **Purpose:** Student academic performance records
- **Foreign Keys:** student_id → users(id), lecturer_id → lecturers(id)

### 7. **attendance**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Student attendance tracking
- **Foreign Keys:** student_id → users(id), lecturer_id → lecturers(id)

### 8. **appointments**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Counselling appointment scheduling
- **Foreign Keys:** student_id → users(id), counsellor_id → counsellors(id)

### 9. **study_materials**
- **Primary Key:** `material_id` (INT, AUTO_INCREMENT)
- **Purpose:** Educational resources and documents
- **Foreign Keys:** uploaded_by → users(id)

### 10. **messages**
- **Primary Key:** `msg_id` (INT, AUTO_INCREMENT)
- **Purpose:** Internal communication system
- **Foreign Keys:** sender_id → users(id), receiver_id → users(id)

### 11. **self_help_resources**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Self-help materials and resources
- **Foreign Keys:** created_by → users(id)

### 12. **counselling_sessions**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Detailed counselling session records
- **Foreign Keys:** student_id → users(id), counsellor_id → counsellors(id), lecturer_id → lecturers(id)

### 13. **email_registry**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Email duplicate prevention system
- **Key Fields:** email, email_hash (SHA-256)

### 14. **email_verifications**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** Email verification process tracking
- **Key Fields:** user_id, user_type, code, expires_at

### 15. **user_subject_views**
- **Primary Key:** `id` (INT, AUTO_INCREMENT)
- **Purpose:** User interaction with subjects tracking
- **Foreign Keys:** user_id → users(id), subject_id → subjects(subject_id)

---

## 🔗 Foreign Key Relationships

### Core Relationships:
1. **appointments** → **users** (student_id)
2. **appointments** → **counsellors** (counsellor_id)
3. **attendance** → **users** (student_id)
4. **attendance** → **lecturers** (lecturer_id)
5. **student_marks** → **users** (student_id)
6. **student_marks** → **lecturers** (lecturer_id)
7. **study_materials** → **lecturers** (uploaded_by)
8. **messages** → **users** (sender_id, receiver_id)
9. **counselling_sessions** → **users**, **counsellors**, **lecturers**

---

## 📈 Database Benefits

### ✅ **Data Integrity**
- Every table has a unique primary key
- Foreign key constraints ensure referential integrity
- Proper indexes for performance optimization

### ✅ **Performance**
- AUTO_INCREMENT primary keys for fast inserts
- Indexed foreign key columns
- Optimized query performance

### ✅ **Scalability**
- Proper normalization
- Efficient relationship structure
- Ready for production use

---

## 🚀 To View in MySQL Workbench:

1. **Open MySQL Workbench**
2. **Create New Connection:**
   - Connection Name: GrowED KDU
   - Hostname: 127.0.0.1
   - Port: 3306
   - Username: root
3. **Connect and Navigate to:** `kdu_app_nodejs` schema
4. **View Tables:** All 15 tables with primary keys will be visible
5. **Check Relationships:** Use ER Diagram feature to see foreign key relationships

---

*Generated on: October 15, 2025*
*Database Status: ✅ All primary keys successfully implemented*