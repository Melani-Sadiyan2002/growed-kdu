# Script to check MySQL tables
Write-Host "Checking MySQL tables in kdu_app database..." -ForegroundColor Cyan

# Check if MySQL command-line client is available
$mysqlExists = $null
try {
    $mysqlExists = Get-Command mysql -ErrorAction SilentlyContinue
} catch {}

if (-not $mysqlExists) {
    Write-Host "MySQL command-line client not found. Make sure MySQL is installed and in your PATH." -ForegroundColor Red
    Write-Host "See MYSQL-SETUP.md for installation instructions." -ForegroundColor Yellow
    exit 1
}

# Try with empty password first (common for XAMPP)
Write-Host "Attempting to connect with empty password..." -ForegroundColor Gray
$output = mysql -u root -e "USE kdu_app; SHOW TABLES;" 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "Successfully connected to kdu_app database!" -ForegroundColor Green
    Write-Host "Tables in kdu_app database:" -ForegroundColor Cyan
    Write-Host $output
    exit 0
}

# If failed, prompt for password
Write-Host "Connection failed with empty password." -ForegroundColor Yellow
Write-Host "Please enter your MySQL root password:" -ForegroundColor Cyan
$password = Read-Host -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($password)
$passwordText = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

# Try with provided password
Write-Host "Attempting to connect with provided password..." -ForegroundColor Gray
# We need to use the MYSQL_PWD environment variable to pass the password securely
$env:MYSQL_PWD = $passwordText
try {
    $output = mysql -u root -e "USE kdu_app; SHOW TABLES;" 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Successfully connected to kdu_app database!" -ForegroundColor Green
        Write-Host "Tables in kdu_app database:" -ForegroundColor Cyan
        Write-Host $output
    } else {
        Write-Host "Failed to connect to MySQL with provided password." -ForegroundColor Red
        Write-Host "Error: $output" -ForegroundColor Red
        Write-Host "Make sure MySQL is running and the credentials are correct." -ForegroundColor Yellow
    }
} finally {
    # Clear the password from environment for security
    $env:MYSQL_PWD = ""
}