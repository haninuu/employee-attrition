# AGENT.md

## Project Name

Employee Attrition Prediction Platform

---

# Objective

Build a modern, production-ready web application that predicts employee attrition using machine learning.

The application should help HR teams:

* Predict employee resignation risk
* Understand why employees may leave
* Monitor workforce health
* Identify high-risk employees
* Generate retention recommendations
* Analyze HR trends through dashboards

The final result should resemble a modern SaaS product rather than an academic project.

---

# Tech Stack

## Fullstack Next.js

* Next.js 16 (App Router & API Routes)
* TypeScript
* Tailwind CSS
* Lucide Icons
* Recharts
* React Hook Form
* Zod

## Database & ORM

* PostgreSQL
* Prisma ORM

## ML & Explainable AI (TypeScript)

* TypeScript-based prediction model (Gradient Boosting / Random Forest logic)
* SHAP-like Local Feature Attribution Engine in TypeScript
* Automated Recommendation Engine based on risk factors

## Authentication

* JWT Authentication via Next.js Middleware and cookies
* Role Based Access Control (Admin, HR Manager, Viewer)

---

# Design Requirements

Create a premium SaaS dashboard experience.

Design inspiration:

* Linear
* Stripe Dashboard
* Vercel Dashboard
* Notion Analytics

Avoid:

* Bootstrap appearance
* Old admin templates
* Generic academic project UI

---

# Color System

Primary:

* Indigo
* Violet

Secondary:

* Slate

Success:

* Emerald

Warning:

* Amber

Danger:

* Red

Use Tailwind design tokens.

---

# UI Style

Requirements:

* Clean layout
* Soft shadows
* Large spacing
* Rounded corners
* Modern cards
* Smooth transitions
* Professional typography

Use:

* rounded-2xl
* shadow-sm
* border-slate-200
* backdrop blur effects where appropriate

---

# Responsive Requirements

The entire application must be fully responsive.

Breakpoints:

Mobile:

* 320px+

Tablet:

* 768px+

Desktop:

* 1024px+

Large Desktop:

* 1440px+

Requirements:

### Mobile

* Collapsible sidebar
* Stacked cards
* Responsive tables
* Touch-friendly controls

### Tablet

* Adaptive grid layouts
* Optimized dashboard widgets

### Desktop

* Multi-column dashboard
* Full analytics view

No horizontal scrolling.

All pages must be tested for responsiveness.

---

# Application Pages

## 1. Authentication

Pages:

### Login

Fields:

* Email
* Password

Features:

* Remember me
* Forgot password

---

## 2. Dashboard

Route:

/dashboard

Display:

### KPI Cards

* Total Employees
* Attrition Rate
* High Risk Employees
* Average Satisfaction

### Charts

* Attrition by Department
* Attrition by Age
* Attrition by Job Role
* Monthly Trends

### Risk Overview

Top 10 employees at risk.

---

## 3. Employee Management

Route:

/employees

Features:

* Search
* Filter
* Pagination
* Sort

Columns:

* Employee ID
* Name
* Department
* Job Role
* Risk Score
* Status

Actions:

* View
* Predict
* Edit

---

## 4. Employee Detail

Route:

/employees/[id]

Display:

### Profile Card

* Employee Information

### Prediction Result

* Leave
* Stay

### Risk Score

Example:

87%

### SHAP Analysis

Show:

* Positive factors
* Negative factors

### Retention Recommendations

Generated automatically.

---

## 5. Single Prediction

Route:

/prediction

Input fields:

* Age
* Department
* Monthly Income
* Job Satisfaction
* Overtime
* Distance From Home
* Years At Company
* Work Life Balance

Output:

Prediction:

* Stay
* Leave

Probability:

* XX%

Risk:

* Low
* Medium
* High

---

## 6. Bulk Prediction

Route:

/bulk-prediction

Features:

* CSV Upload
* Validation
* Batch Prediction

Results table:

* Employee ID
* Prediction
* Risk Score

Export:

* CSV
* Excel

---

## 7. Analytics

Route:

/analytics

Charts:

* Attrition Trend
* Department Comparison
* Satisfaction Analysis
* Income Analysis
* Overtime Analysis

Filters:

* Department
* Job Role
* Date Range

---

## 8. Reports

Route:

/reports

Generate:

* PDF Report
* Excel Report

Report contains:

* KPIs
* Charts
* Recommendations

---

# Machine Learning Requirements

Model:

* XGBoost Classifier

Training Pipeline:

* Missing value handling
* Encoding
* Scaling
* Feature selection

Metrics:

* Accuracy
* Precision
* Recall
* F1 Score
* ROC-AUC

Save model:

models/employee_attrition_model.pkl

---

# Explainable AI

Use SHAP.

For every prediction provide:

### Top Risk Factors

Example:

1. Overtime
2. Low Satisfaction
3. Long Distance

### Top Retention Factors

Example:

1. High Income
2. Good Work-Life Balance

Visualize SHAP values.

---

# Retention Recommendation Engine

Generate recommendations based on risk factors.

Example:

IF Overtime = High

Recommendation:

* Reduce overtime workload

IF Satisfaction = Low

Recommendation:

* Conduct engagement survey

IF Income = Low

Recommendation:

* Review compensation package

---

# Database Schema

Tables:

users
employees
predictions
audit_logs

Use UUID primary keys.

Include:

created_at
updated_at

on all tables.

---

# Security

Requirements:

* JWT Authentication
* Password Hashing
* Input Validation
* SQL Injection Protection
* Rate Limiting
* CSRF Protection
* Secure Headers

---

# Coding Standards

Requirements:

* Strict TypeScript
* Clean Architecture
* SOLID Principles
* Feature-based folder structure
* Reusable components
* No duplicated code

---

# Folder Structure

app/
├── app/                  # Next.js App Router & API routes
│   ├── api/              # API endpoints (auth, employees, predicts, bulk, analytics)
│   └── (dashboard)/      # UI Pages (dashboard, employees, predict, bulk, analytics, reports)
├── components/           # Reusable UI components
├── features/             # Business & ML Logic (ml, shap, recommendation engine)
├── hooks/                # Custom React Hooks
├── services/             # API client / local services
├── types/                # TypeScript Types
├── lib/                  # Shared utility modules (auth, prisma, prediction-engine)
└── prisma/               # Prisma schema & migrations

---

# Deliverables

The agent must generate:

1. Complete Fullstack Next.js app with responsive UI
2. PostgreSQL database schema (Prisma)
3. Custom ML prediction engine in TypeScript
4. Custom SHAP-like explainable AI engine in TypeScript
5. Recommendation engine integrated into UI and reports
6. CSV/Excel bulk prediction and download
7. Modern responsive dashboard and charts
8. API endpoints for HR system integration
9. PDF and Excel export features
10. Single-container Docker deployment (Next.js + Postgres)

The final product must look and behave like a real commercial HR Analytics SaaS platform.
