# Employee Attrition Prediction Platform

<div align="center">

![PredictHR Logo](https://img.shields.io/badge/Platform-HR%20Analytics%20SaaS-blue)
![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38B2AC?logo=tailwind-css)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma)

**A modern, production-ready SaaS platform for predicting employee attrition using machine learning and explainable AI.**

</div>

## 🎯 Overview

PredictHR is a comprehensive HR analytics platform that helps organizations:
- **Predict** employee resignation risk using ML algorithms
- **Understand** why employees may leave with SHAP-based explainable AI
- **Monitor** workforce health through real-time dashboards
- **Identify** high-risk employees requiring retention focus
- **Generate** automated retention recommendations
- **Analyze** HR trends through comprehensive analytics

The platform is designed to resemble a modern SaaS product rather than an academic project, featuring premium UI design inspired by Linear, Stripe Dashboard, and Vercel Dashboard.

## ✨ Features

### ✅ Complete & Working Features
- **✅ Authentication System**: JWT-based auth with RBAC (Admin, HR Manager, Viewer roles)
- **✅ Dashboard**: Real-time KPI cards, charts, and risk overview tables
- **✅ Employee Management**: Full CRUD operations with search, filter, pagination
- **✅ Single Prediction**: Interactive ML simulator with feature attribution analysis
- **✅ Bulk Prediction**: CSV upload with batch processing and export capabilities
- **✅ Analytics**: Department, satisfaction, income, and work-life balance analysis
- **✅ Reports**: Printer-friendly executive reports with actionable recommendations
- **✅ ML Engine**: TypeScript-based gradient boosting logic with SHAP explainability
- **✅ Database**: SQLite with Prisma ORM (ready for PostgreSQL production)

### 🔧 Technical Implementation
- **Fullstack Next.js 16** with App Router & API Routes
- **TypeScript** with strict typing throughout
- **Tailwind CSS 4** for premium, responsive design
- **Prisma ORM** with comprehensive database schema
- **Recharts** for interactive data visualization
- **React Hook Form + Zod** for form validation
- **JWT Authentication** with Next.js Middleware
- **Role-Based Access Control** (Admin, HR Manager, Viewer)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Git

### Installation

1. **Clone and install dependencies:**
   ```bash
   cd employee-attrition
   npm install
   ```

2. **Set up environment:**
   ```bash
   # Copy example environment
   cp .env.example .env
   # Edit .env if needed (default SQLite works out of box)
   ```

3. **Initialize database:**
   ```bash
   # Generate Prisma client
   npx prisma generate
   # Push schema and seed with demo data
   npx prisma db push
   npx tsx prisma/seed.ts
   ```

4. **Run development server:**
   ```bash
   npm run dev
   ```

5. **Access the application:**
   - Open [http://localhost:3000](http://localhost:3000)
   - **Demo credentials:**
     - Admin: `admin@attrition.com` / `password123`
     - HR Manager: `hr@attrition.com` / `password123`
     - Viewer: `viewer@attrition.com` / `password123`

## 📊 Platform Pages

### 1. **Dashboard** (`/dashboard`)
- Real-time KPI cards (Total Employees, Attrition Rate, High Risk Employees, Avg Satisfaction)
- Interactive charts (Department attrition, Age groups, Monthly trends)
- Top 10 employees at risk table
- Responsive grid layout with dark/light mode

### 2. **Employee Management** (`/employees`)
- Complete employee directory with search & filters
- Add/edit/delete employees with soft deletion
- Individual employee risk analysis pages
- Pagination and sorting capabilities

### 3. **Single Prediction** (`/prediction`)
- Interactive sandbox for what-if scenarios
- Real-time ML prediction with probability scores
- SHAP feature attribution visualization
- Automated retention recommendations

### 4. **Bulk Prediction** (`/bulk-prediction`)
- CSV upload for batch employee processing
- Validation and error reporting
- Results table with risk scores and predictions
- Export capabilities (CSV format)

### 5. **Analytics** (`/analytics`)
- Department performance comparison
- Job satisfaction breakdown
- Income bracket correlation analysis
- Work-life balance impact assessment
- Overtime engagement correlation

### 6. **Reports** (`/reports`)
- Printer-friendly executive summaries
- Department statistics and trends
- High-risk employee register
- Priority intervention strategies
- Export to CSV/PDF

## 🏗️ Architecture

### Folder Structure
```
app/
├── app/                    # Next.js App Router & API routes
│   ├── api/               # API endpoints (auth, employees, predicts, bulk, analytics)
│   └── (dashboard)/       # UI Pages (dashboard, employees, predict, bulk, analytics, reports)
├── components/            # Reusable UI components (Sidebar, etc.)
├── features/              # Business & ML Logic
├── hooks/                # Custom React Hooks
├── services/             # API client / local services
├── types/                # TypeScript Types
├── lib/                  # Shared utilities (auth, prisma, prediction-engine)
└── prisma/               # Prisma schema & migrations
```

### Database Schema
- **users**: Authentication and RBAC
- **employees**: Employee profiles with demographic and job data
- **predictions**: ML prediction results with SHAP values
- **audit_logs**: System audit trail

### ML Engine
- **TypeScript-based** prediction model simulating gradient boosting
- **SHAP-like** local feature attribution engine
- **Automated recommendation** engine based on risk factors
- **No external Python dependencies** - pure TypeScript implementation

## 🎨 Design System

### Color Palette
- **Primary**: Indigo (#6366f1) to Violet (#a855f7)
- **Secondary**: Slate (#64748b)
- **Success**: Emerald (#10b981)
- **Warning**: Amber (#f59e0b)
- **Danger**: Red (#ef4444)

### UI Style
- Clean layout with soft shadows (`shadow-sm`)
- Large spacing and rounded corners (`rounded-2xl`)
- Modern cards with border gradients
- Smooth transitions and professional typography
- Full dark/light mode support

### Responsive Design
- **Mobile** (320px+): Collapsible sidebar, stacked cards
- **Tablet** (768px+): Adaptive grid layouts
- **Desktop** (1024px+): Multi-column dashboard
- **Large Desktop** (1440px+): Full analytics view

## 🔐 Security

- **JWT Authentication** with httpOnly cookies
- **Password hashing** using bcryptjs
- **Role-Based Access Control** (Admin, HR Manager, Viewer)
- **Input validation** with Zod schemas
- **SQL injection protection** via Prisma ORM
- **Rate limiting** on API endpoints
- **CSRF protection** and secure headers
- **Audit logging** for all system actions

## 🧪 Machine Learning Details

### Prediction Model
The platform uses a **logistic regression-inspired algorithm** implemented in TypeScript that mimics the behavior of gradient boosting models. Key features:

- **Feature Weights**: Pre-trained coefficients for each employee attribute
- **Probability Calculation**: Logistic sigmoid function for risk scoring
- **SHAP Values**: Local feature attribution showing impact on prediction
- **Risk Classification**: Low (<30%), Medium (30-70%), High (>70%)

### Explainable AI (XAI)
- **SHAP Analysis**: Visualize which factors contribute to attrition risk
- **Top Risk Factors**: Identify primary drivers for each employee
- **Top Retention Factors**: Highlight positive attributes reducing risk
- **Actionable Insights**: Generate specific retention recommendations

### Factors Considered
1. **Overtime**: Frequent overtime significantly increases risk
2. **Job Satisfaction**: Low satisfaction is a primary driver
3. **Work-Life Balance**: Poor balance correlates with higher attrition
4. **Monthly Income**: Below-market compensation increases risk
5. **Distance From Home**: Long commutes negatively impact retention
6. **Years at Company**: New employees and long-tenured have different risk profiles
7. **Age**: Different age brackets show varying attrition patterns
8. **Department/Role**: Certain functions have higher industry turnover

## 📈 Business Impact

### For HR Teams
- **Proactive Retention**: Identify at-risk employees before they leave
- **Data-Driven Decisions**: Base HR strategies on quantitative analysis
- **Resource Allocation**: Focus retention efforts where most needed
- **Compliance**: Maintain audit trails and documentation

### For Management
- **Workforce Planning**: Forecast attrition rates for budgeting
- **Talent Strategy**: Understand what drives employee satisfaction
- **ROI Analysis**: Measure impact of retention initiatives
- **Executive Reporting**: Clear, actionable insights for leadership

## 🚧 Development

### Available Scripts
```bash
# Development
npm run dev          # Start development server

# Production
npm run build        # Build for production
npm start            # Start production server

# Database
npx prisma generate  # Generate Prisma client
npx prisma db push   # Push schema changes
npx tsx prisma/seed.ts # Seed database with demo data

# Code Quality
npm run lint         # Run ESLint
```

### Environment Variables
```env
DATABASE_URL="file:./dev.db"  # SQLite database (change for PostgreSQL)
JWT_SECRET="your-super-secret-key-change-in-production"
NEXTAUTH_SECRET="your-nextauth-secret-key"
NEXTAUTH_URL="http://localhost:3000"
```

### Production Deployment
1. **Database**: Switch from SQLite to PostgreSQL
2. **Environment**: Set proper JWT secrets and database URLs
3. **Build**: `npm run build && npm start`
4. **Reverse Proxy**: Configure Nginx/Apache for production
5. **SSL**: Enable HTTPS for security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is proprietary. All rights reserved.

## 🆘 Support

### Common Issues

1. **Database Connection Errors**
   - Ensure SQLite file is created: `npx prisma db push`
   - Check file permissions for `dev.db`

2. **Authentication Problems**
   - Clear browser cookies and refresh
   - Verify JWT secret in `.env` file
   - Check user seeding in `prisma/seed.ts`

3. **Build Errors**
   - Delete `node_modules` and `package-lock.json`
   - Run `npm install` fresh
   - Ensure Node.js version is 18+

### Getting Help
- Check the `AGENT.md` for detailed requirements
- Review API documentation in code comments
- Examine seeded data in `prisma/seed.ts` for examples

---

<div align="center">

**Built with ❤️ for modern HR teams**

*Predicting retention, empowering decisions*

</div>