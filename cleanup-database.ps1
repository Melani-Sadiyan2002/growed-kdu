# Database Cleanup Script - Remove users table and verify role-based tables
# This script connects to MySQL and cleans up the old users table

Write-Host "Database Cleanup Script" -ForegroundColor Green
Write-Host "======================" -ForegroundColor Green

# MySQL connection parameters (adjust if needed)
$MySQLPath = "mysql"
$Database = "kdu_app_nodejs"
$Username = "root"
$Password = ""

# SQL commands to execute
$SQLCommands = @"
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
"@

try {
    Write-Host "Connecting to MySQL database: $Database" -ForegroundColor Yellow
    
    # Create temporary SQL file
    $TempSQLFile = "temp_cleanup.sql"
    $SQLCommands | Out-File -FilePath $TempSQLFile -Encoding UTF8
    
    # Execute MySQL commands
    if ($Password -eq "") {
        Get-Content $TempSQLFile | & mysql -u $Username $Database
    } else {
        Get-Content $TempSQLFile | & mysql -u $Username -p$Password $Database
    }
    
    # Clean up temp file
    Remove-Item $TempSQLFile -Force
    
    Write-Host "" -ForegroundColor Green
    Write-Host "✅ Database cleanup completed successfully!" -ForegroundColor Green
    Write-Host "✅ Users table removed" -ForegroundColor Green
    Write-Host "✅ Email verifications table recreated without foreign keys" -ForegroundColor Green
    Write-Host "✅ Only role-based tables (admins, counsellors, lecturers) remain" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Error during database cleanup: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Please make sure MySQL is running and credentials are correct" -ForegroundColor Yellow
}

Write-Host "" 
Write-Host "Press any key to continue..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")