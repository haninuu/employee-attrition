# Setup Guide for PredictHR Employee Attrition Platform

## Quick Setup (Recommended)

Follow these steps to get the platform running in under 5 minutes:

### 1. Prerequisites
- Node.js 18+ installed
- npm or yarn package manager
- Git (for cloning)

### 2. Installation Steps

```bash
# 1. Clone or extract the project
cd employee-attrition

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# (Optional: Edit .env if you want PostgreSQL instead of SQLite)

# 4. Initialize database
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts

# 5. Start the development server
npm run dev
```

### 3. Access the Platform
- Open [http://localhost:3000](http://localhost:3000)
- Login with demo credentials:
  - **Admin**: `admin@attrition.com` / `password123`
  - **HR Manager**: `hr@attrition.com` / `password123`
  - **Viewer**: `viewer@attrition.com` / `password123`

## Detailed Setup Instructions

### Database Options

#### Option A: SQLite (Default - Quick Start)
The project comes pre-configured with SQLite. No additional setup required.

#### Option B: PostgreSQL (Production)
1. Install PostgreSQL locally or use a cloud service
2. Update `.env`:
   ```
   DATABASE_URL="postgresql://username:password@localhost:5432/employee_attrition"
   ```
3. Run migration:
   ```bash
   npx prisma migrate dev --name init
   ```

### Troubleshooting

#### "Cannot find module" errors
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Database connection issues
```bash
# Reset database
npx prisma db push --force-reset
npx tsx prisma/seed.ts
```

#### Authentication problems
1. Clear browser cookies for localhost:3000
2. Restart the development server
3. Verify JWT secret in `.env` file

#### Port already in use
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in package.json scripts
# Update "dev" script to "next dev -p 3001"
```

### Production Deployment

#### 1. Build for Production
```bash
npm run build
npm start
```

#### 2. Environment Configuration
For production, ensure:
- `NODE_ENV="production"`
- Strong `JWT_SECRET` (use a secure random string)
- Production database URL (PostgreSQL recommended)
- HTTPS enabled with SSL certificates

#### 3. Reverse Proxy Setup (Nginx)
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## Feature Verification

After setup, verify these features work:

### ✅ Dashboard
- [ ] KPI cards show data
- [ ] Charts render without errors
- [ ] Top risk employees table displays

### ✅ Employee Management
- [ ] Search and filter employees
- [ ] Add new employee works
- [ ] View individual employee details

### ✅ Predictions
- [ ] Single prediction generates results
- [ ] SHAP chart displays correctly
- [ ] Bulk CSV upload processes files

### ✅ Authentication
- [ ] Login with all demo accounts
- [ ] Role-based access controls work
- [ ] Logout functions correctly

## Getting Help

### Common Issues
1. **Windows File Path Issues**: Use Git Bash or WSL for command-line operations
2. **Node Version Problems**: Ensure Node.js 18+ is installed
3. **Permission Errors**: Run commands as administrator if needed

### Support Resources
- Check `README.md` for detailed documentation
- Review API routes in `app/api/` for endpoint details
- Examine seeded data in `prisma/seed.ts` for examples

## Next Steps

Once the platform is running:
1. **Customize** the ML model weights in `lib/ml.ts`
2. **Add** your own employee data via CSV import
3. **Extend** features based on your HR needs
4. **Integrate** with existing HR systems via API

---

**Need more help?** Check the code comments or create an issue with your specific problem.