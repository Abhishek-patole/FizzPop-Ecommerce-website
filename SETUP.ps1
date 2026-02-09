# FizzFlow E-Commerce - Quick Setup Guide

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  FizzFlow E-Commerce - Quick Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if PostgreSQL is running
Write-Host "Checking PostgreSQL..." -ForegroundColor Yellow
try {
    $pgStatus = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue
    if ($pgStatus) {
        Write-Host "✅ PostgreSQL service found" -ForegroundColor Green
    } else {
        Write-Host "⚠️  PostgreSQL service not found. Please ensure PostgreSQL is installed and running." -ForegroundColor Red
        exit
    }
} catch {
    Write-Host "⚠️  Could not check PostgreSQL status" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Step 1: Database Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check if .env exists
$envPath = ".\Server\.env"
if (-not (Test-Path $envPath)) {
    Write-Host "❌ .env file not found!" -ForegroundColor Red
    Write-Host "📝 Creating .env from .env.example..." -ForegroundColor Yellow
    Copy-Item ".\Server\.env.example" $envPath
    Write-Host "✅ .env file created" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANT: Please edit Server/.env and set your PostgreSQL password!" -ForegroundColor Yellow
    Write-Host "   Then run this script again." -ForegroundColor Yellow
    
    # Open .env in notepad
    notepad $envPath
    exit
}

Write-Host "✅ .env file exists" -ForegroundColor Green
Write-Host ""

# Ask to initialize database
Write-Host "Do you want to initialize the database? (Y/N)" -ForegroundColor Yellow
$initDb = Read-Host
if ($initDb -eq "Y" -or $initDb -eq "y") {
    Write-Host ""
    Write-Host "🔧 Initializing database..." -ForegroundColor Cyan
    Set-Location .\Server
    node scripts/init_database.js
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database initialized successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Database initialization failed. Please check your PostgreSQL credentials." -ForegroundColor Red
        Set-Location ..
        exit
    }
    Set-Location ..
}

Write-Host ""

# Ask to seed database
Write-Host "Do you want to seed sample data? (Y/N)" -ForegroundColor Yellow
$seedDb = Read-Host
if ($seedDb -eq "Y" -or $seedDb -eq "y") {
    Write-Host ""
    Write-Host "🌱 Seeding database..." -ForegroundColor Cyan
    Set-Location .\Server
    node scripts/seed_database.js
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Database seeded successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Database seeding failed." -ForegroundColor Red
    }
    Set-Location ..
}

Write-Host ""

# Ask to create admin
Write-Host "Do you want to create an admin user? (Y/N)" -ForegroundColor Yellow
$createAdmin = Read-Host
if ($createAdmin -eq "Y" -or $createAdmin -eq "y") {
    Write-Host ""
    Write-Host "👤 Creating admin user..." -ForegroundColor Cyan
    Set-Location .\Server
    node scripts/create_admin.js
    Set-Location ..
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Step 2: Install Dependencies" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Check if node_modules exist in Server
if (-not (Test-Path ".\Server\node_modules")) {
    Write-Host "📦 Installing backend dependencies..." -ForegroundColor Cyan
    Set-Location .\Server
    npm install
    Set-Location ..
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✅ Backend dependencies already installed" -ForegroundColor Green
}

Write-Host ""

# Check if node_modules exist in client
if (-not (Test-Path ".\client\node_modules")) {
    Write-Host "📦 Installing frontend dependencies..." -ForegroundColor Cyan
    Set-Location .\client
    npm install
    Set-Location ..
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "✅ Frontend dependencies already installed" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete! 🎉" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To start the application:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Start the backend:" -ForegroundColor White
Write-Host "   cd Server" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "2. In a new terminal, start the frontend:" -ForegroundColor White
Write-Host "   cd client" -ForegroundColor Gray
Write-Host "   npm run dev" -ForegroundColor Gray
Write-Host ""
Write-Host "3. Visit: http://localhost:3000" -ForegroundColor White
Write-Host ""
Write-Host "📄 Admin credentials are saved in: admin_credentials.txt" -ForegroundColor Cyan
Write-Host ""
Write-Host "For more information, see README.md" -ForegroundColor Gray
Write-Host ""
