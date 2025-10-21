# PowerShell Commands to View GrowED KDU Database

# Method 1: Using MySQL Command Line (if mysql.exe is in PATH)
# Connect to MySQL
mysql -u root -p

# Once connected, run these SQL commands:
USE kdu_app_nodejs;

# Show all tables
SHOW TABLES;

# Show primary keys
SELECT TABLE_NAME, COLUMN_NAME as PRIMARY_KEY, DATA_TYPE 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'kdu_app_nodejs' AND COLUMN_KEY = 'PRI' 
ORDER BY TABLE_NAME;

# Show foreign keys
SELECT TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME
FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
WHERE TABLE_SCHEMA = 'kdu_app_nodejs' AND REFERENCED_TABLE_SCHEMA IS NOT NULL
ORDER BY TABLE_NAME;

# Exit MySQL
EXIT;

# Method 2: Using our Node.js script (already working)
cd D:\figma-wireframe-starter\figma-wireframe-starter\server\migrations
node check-keys.js

# Method 3: Check if MySQL Workbench is running
Get-Process | Where-Object {$_.ProcessName -like "*MySQL*"}

# Method 4: Open MySQL Workbench directly
& "C:\Program Files\MySQL\MySQL Workbench 8.0\MySQLWorkbench.exe"