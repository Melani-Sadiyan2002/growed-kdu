# 🚀 Deployment Guide for GrowED KDU

## 📋 Pre-Deployment Checklist

### ✅ **Local Development Ready**
- [x] All 15 database tables with primary keys implemented
- [x] Frontend and backend servers running successfully  
- [x] Email validation and authentication working
- [x] Database migrations completed
- [x] Git repository initialized with all files

### ✅ **Production Requirements**
- [ ] Production MySQL server
- [ ] Production domain/hosting service  
- [ ] SSL certificate for HTTPS
- [ ] Environment variables configured
- [ ] Email SMTP service (optional)

## 🌐 **Deployment Options**

### **Option 1: Full Stack Hosting (Recommended)**

#### **Vercel + PlanetScale (Free Tier)**
```bash
# Frontend (Vercel)
npm run build
# Deploy dist/ folder to Vercel

# Database (PlanetScale - MySQL compatible)
# Import your schema with primary keys
```

#### **Netlify + Railway**
```bash
# Frontend (Netlify)
npm run build
# Deploy dist/ folder to Netlify

# Backend + Database (Railway)
# Deploy server/ folder with MySQL
```

### **Option 2: VPS/Cloud Server**

#### **DigitalOcean Droplet / AWS EC2**
```bash
# Install Node.js, MySQL, Nginx
sudo apt update
sudo apt install nodejs npm mysql-server nginx

# Clone repository
git clone https://github.com/yourusername/growed-kdu.git
cd growed-kdu

# Install dependencies
npm install
cd server && npm install

# Set up MySQL
sudo mysql_secure_installation
mysql -u root -p < server/migrations/006-complete-schema-with-keys.sql

# Configure environment
cp server/.env.example server/.env
# Edit with production values

# Build frontend
npm run build

# Set up Nginx reverse proxy
# Configure SSL with Let's Encrypt
```

### **Option 3: Docker Deployment**

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine

WORKDIR /app
COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

EXPOSE 3000 4000
CMD ["npm", "start"]
```

Create `docker-compose.yml`:
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
      - "4000:4000"
    environment:
      - DB_HOST=mysql
      - DB_NAME=kdu_app_nodejs
    depends_on:
      - mysql
  
  mysql:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: your_password
      MYSQL_DATABASE: kdu_app_nodejs
    volumes:
      - mysql_data:/var/lib/mysql
      - ./server/migrations:/docker-entrypoint-initdb.d
    ports:
      - "3306:3306"

volumes:
  mysql_data:
```

## 🔧 **Environment Configuration**

### **Production .env file**
```env
# Database Configuration
DB_HOST=your-production-mysql-host
DB_PORT=3306
DB_USER=your-mysql-user
DB_PASS=your-secure-password
DB_NAME=kdu_app_nodejs

# Server Configuration
PORT=4000
NODE_ENV=production
FRONTEND_ORIGIN=https://your-domain.com

# Email Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@domain.com
SMTP_PASS=your-app-password

# Security
JWT_SECRET=your-very-secure-random-string
BCRYPT_ROUNDS=12
```

### **Frontend Environment (if needed)**
```env
VITE_API_URL=https://your-api-domain.com
VITE_APP_NAME=GrowED KDU
```

## 🗄️ **Database Setup**

### **Production MySQL Setup**
```sql
-- Create database
CREATE DATABASE kdu_app_nodejs CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create production user
CREATE USER 'kdu_user'@'%' IDENTIFIED BY 'secure_password';
GRANT ALL PRIVILEGES ON kdu_app_nodejs.* TO 'kdu_user'@'%';
FLUSH PRIVILEGES;

-- Run migrations
USE kdu_app_nodejs;
SOURCE /path/to/migrations/006-complete-schema-with-keys.sql;
```

### **Verify Primary Keys in Production**
```sql
-- Check all primary keys are created
SELECT TABLE_NAME, COLUMN_NAME as PRIMARY_KEY 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'kdu_app_nodejs' 
AND COLUMN_KEY = 'PRI'
ORDER BY TABLE_NAME;

-- Should return 15 tables with primary keys
```

## 🔒 **Security Configuration**

### **Nginx Configuration**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name your-domain.com;
    
    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;
    
    # Frontend
    location / {
        root /var/www/growed-kdu/dist;
        try_files $uri $uri/ /index.html;
    }
    
    # Backend API
    location /api {
        proxy_pass http://localhost:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### **Process Management (PM2)**
```bash
# Install PM2 globally
npm install -g pm2

# Create PM2 ecosystem file
```

Create `ecosystem.config.js`:
```javascript
module.exports = {
  apps: [{
    name: 'growed-kdu-api',
    script: 'server/index.js',
    cwd: '/var/www/growed-kdu',
    env: {
      NODE_ENV: 'production',
      PORT: 4000
    },
    instances: 1,
    exec_mode: 'fork',
    watch: false,
    max_memory_restart: '1G',
    error_file: './logs/err.log',
    out_file: './logs/out.log',
    log_file: './logs/combined.log',
    time: true
  }]
}
```

```bash
# Start with PM2
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 📊 **Monitoring & Maintenance**

### **Health Check Endpoints**
Add to `server/index.js`:
```javascript
// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: 'Connected', // Add actual DB check
    version: '1.0.0'
  })
})
```

### **Log Monitoring**
```bash
# PM2 logs
pm2 logs growed-kdu-api

# Nginx logs
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log

# MySQL logs
tail -f /var/log/mysql/error.log
```

### **Database Backup**
```bash
# Create backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u kdu_user -p kdu_app_nodejs > /backups/kdu_backup_$DATE.sql
find /backups -name "kdu_backup_*.sql" -mtime +7 -delete
```

## 🚀 **Performance Optimization**

### **Frontend Optimization**
```bash
# Build with optimizations
npm run build

# Enable Gzip in Nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

### **Database Optimization**
```sql
-- Add indexes for better performance (already included in schema)
SHOW INDEX FROM appointments;
SHOW INDEX FROM users;
SHOW INDEX FROM student_marks;

-- Monitor slow queries
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;
```

## 🧪 **Post-Deployment Testing**

### **API Testing**
```bash
# Test authentication
curl -X POST https://your-domain.com/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kdu.ac.lk","password":"password"}'

# Test email validation
curl -X POST https://your-domain.com/api/check-email \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com"}'
```

### **Frontend Testing**
- [ ] Login/logout functionality
- [ ] Dashboard loading for all user types
- [ ] Appointment booking system
- [ ] Real-time email validation
- [ ] Mobile responsiveness

### **Database Testing**
- [ ] All 15 tables with primary keys
- [ ] Foreign key constraints working
- [ ] Sample data loaded correctly
- [ ] Backup/restore procedures

## 📞 **Support & Troubleshooting**

### **Common Issues**

1. **Database Connection Error**
   ```bash
   # Check MySQL service
   sudo systemctl status mysql
   
   # Check connection
   mysql -u kdu_user -p kdu_app_nodejs
   ```

2. **CORS Errors**
   ```javascript
   // Update FRONTEND_ORIGIN in .env
   FRONTEND_ORIGIN=https://your-domain.com
   ```

3. **File Permissions**
   ```bash
   # Fix ownership
   sudo chown -R www-data:www-data /var/www/growed-kdu
   sudo chmod -R 755 /var/www/growed-kdu
   ```

### **Performance Monitoring**
- Use PM2 monitoring dashboard
- Set up log alerts for errors
- Monitor database performance
- Track API response times

---

**Your GrowED KDU system is production-ready! 🎯**

All 15 database tables with primary keys ensure optimal performance and data integrity for your KDU student management system.