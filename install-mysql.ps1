# MySQL Installer Script for Windows
# This script will download and set up MySQL for your application

# Define MySQL version and download URL
$mysqlVersion = "8.0.35"
$downloadUrl = "https://dev.mysql.com/get/Downloads/MySQL-8.0/mysql-$mysqlVersion-winx64.zip"
$downloadPath = "$env:TEMP\mysql.zip"
$installDir = "D:\mysql"
$configFile = "$installDir\my.ini"
$rootPassword = "password123"

Write-Host "Setting up MySQL for your application..." -ForegroundColor Cyan
Write-Host "This will download and configure MySQL Server $mysqlVersion" -ForegroundColor Cyan

# Create installation directory if it doesn't exist
if (!(Test-Path $installDir)) {
    Write-Host "Creating installation directory..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Path $installDir | Out-Null
}

# Download MySQL if it's not already downloaded
if (!(Test-Path $downloadPath)) {
    Write-Host "Downloading MySQL Server $mysqlVersion..." -ForegroundColor Yellow
    
    # Check if Invoke-WebRequest is available
    if (Get-Command Invoke-WebRequest -ErrorAction SilentlyContinue) {
        try {
            Invoke-WebRequest -Uri $downloadUrl -OutFile $downloadPath -UseBasicParsing
        }
        catch {
            Write-Host "Failed to download MySQL. Error: $_" -ForegroundColor Red
            Write-Host "Please download MySQL manually from: https://dev.mysql.com/downloads/mysql/" -ForegroundColor Yellow
            exit 1
        }
    }
    else {
        Write-Host "Invoke-WebRequest not available. Using .NET WebClient..." -ForegroundColor Yellow
        try {
            (New-Object System.Net.WebClient).DownloadFile($downloadUrl, $downloadPath)
        }
        catch {
            Write-Host "Failed to download MySQL. Error: $_" -ForegroundColor Red
            Write-Host "Please download MySQL manually from: https://dev.mysql.com/downloads/mysql/" -ForegroundColor Yellow
            exit 1
        }
    }
}

# Extract MySQL
if (!(Test-Path "$installDir\bin")) {
    Write-Host "Extracting MySQL..." -ForegroundColor Yellow
    
    # Use .NET to extract the zip
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    [System.IO.Compression.ZipFile]::ExtractToDirectory($downloadPath, $installDir)
    
    # Move contents from nested directory to main directory
    $extractedDir = Get-ChildItem -Path $installDir -Filter "mysql*" -Directory | Select-Object -First 1
    if ($extractedDir) {
        Get-ChildItem -Path $extractedDir.FullName | Move-Item -Destination $installDir
        Remove-Item -Path $extractedDir.FullName -Force -Recurse
    }
}

# Create configuration file
if (!(Test-Path $configFile)) {
    Write-Host "Creating MySQL configuration..." -ForegroundColor Yellow
    $config = @"
[mysqld]
# Set basedir to your installation path
basedir=$installDir
# Set datadir to the data directory
datadir=$installDir\data
# Port for MySQL server
port=3306
# Default character set
character-set-server=utf8mb4
# Default collation
collation-server=utf8mb4_unicode_ci
# Default authentication plugin
default-authentication-plugin=mysql_native_password
# Allow connections from any IP
bind-address=0.0.0.0

[client]
# Default connection settings
port=3306
default-character-set=utf8mb4
"@
    $config | Out-File -FilePath $configFile -Encoding ASCII
}

# Initialize MySQL if data directory doesn't exist
if (!(Test-Path "$installDir\data")) {
    Write-Host "Initializing MySQL data directory..." -ForegroundColor Yellow
    $env:Path = "$installDir\bin;" + $env:Path
    & "$installDir\bin\mysqld" --initialize-insecure --basedir=$installDir --datadir=$installDir\data
}

# Install MySQL as a service
if (!(Get-Service -Name "MySQL" -ErrorAction SilentlyContinue)) {
    Write-Host "Installing MySQL as a Windows service..." -ForegroundColor Yellow
    $env:Path = "$installDir\bin;" + $env:Path
    & "$installDir\bin\mysqld" --install MySQL --defaults-file=$configFile
}

# Start MySQL service
$service = Get-Service -Name "MySQL" -ErrorAction SilentlyContinue
if ($service -and $service.Status -ne "Running") {
    Write-Host "Starting MySQL service..." -ForegroundColor Yellow
    Start-Service MySQL
    Start-Sleep -Seconds 5
}

# Set root password and create database
Write-Host "Setting up root password and creating database..." -ForegroundColor Yellow
$env:Path = "$installDir\bin;" + $env:Path

# Create a temporary SQL script
$tempSqlFile = "$env:TEMP\mysql_setup.sql"
@"
ALTER USER 'root'@'localhost' IDENTIFIED BY '$rootPassword';
CREATE DATABASE IF NOT EXISTS figma_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS kdu_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON *.* TO 'root'@'localhost';
FLUSH PRIVILEGES;
"@ | Out-File -FilePath $tempSqlFile -Encoding ASCII

# Run the SQL script
try {
    & "$installDir\bin\mysql" -u root --execute="source $tempSqlFile"
    
    Write-Host "MySQL setup completed successfully!" -ForegroundColor Green
    Write-Host "MySQL installed at: $installDir" -ForegroundColor Green
    Write-Host "Root password: $rootPassword" -ForegroundColor Green
    Write-Host "You can now use MySQL with your application." -ForegroundColor Green
    
    # Update the .env file with the new database connection details
    $envFile = "d:\figma-wireframe-starter\figma-wireframe-starter\.env"
    if (Test-Path $envFile) {
        $envContent = Get-Content $envFile -Raw
        $envContent = $envContent -replace "DB_PASS=.*", "DB_PASS=$rootPassword"
        $envContent | Out-File -FilePath $envFile -Encoding UTF8
        Write-Host "Updated database password in .env file" -ForegroundColor Green
    }
}
catch {
    Write-Host "Failed to configure MySQL. Error: $_" -ForegroundColor Red
}

# Clean up
Remove-Item -Path $tempSqlFile -Force -ErrorAction SilentlyContinue