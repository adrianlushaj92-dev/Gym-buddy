# Financial Tracking Application

## Project Overview
A comprehensive financial tracking application designed for expense and income management, specifically built for tax preparation and accountant reporting purposes. The system allows users to track transactions, categorize expenses, and generate reports suitable for financial professionals.

## Project Goal
Create a comprehensive program to collate yearly expenses and income data that can be presented to an accountant for tax and financial reporting purposes.

## Project Architecture

### Database Schema (PostgreSQL)
- **transactions**: Core transaction records with amount, category, type, date
- **categories**: Income and expense categories for organization
- **user_profile**: Business information including ABN, TFN, financial year
- **settings**: Application configuration (currency, date format)

### Backend (Express.js + Drizzle ORM)
- RESTful API endpoints for CRUD operations
- Transaction management and reporting
- Category-based data aggregation
- Financial summary calculations

### Frontend (React + TypeScript + shadcn/ui)
- **Dashboard**: Overview with financial summaries and charts
- **Transactions**: List view with search, filter, and CRUD operations
- **Add Transaction**: Form for creating new income/expense entries
- **Edit Transaction**: Form for modifying existing transactions
- **Reports**: Analytics with charts and category breakdowns
- **Profile**: Business details and financial year settings

## Key Features
- ✓ Transaction CRUD with categories and types
- ✓ Financial year-based reporting
- ✓ Category-wise expense/income tracking
- ✓ Business profile management (ABN/TFN support)
- ✓ Dashboard with real-time summaries
- ✓ Export-ready data for accountants
- ✓ Responsive design with mobile navigation

## Technology Stack
- **Frontend**: React, TypeScript, TanStack Query, shadcn/ui, Tailwind CSS
- **Backend**: Express.js, Drizzle ORM
- **Database**: PostgreSQL
- **Build**: Vite, tsx
- **UI Components**: Radix UI primitives

## Recent Changes
- January 22, 2025: Completed transformation from gym app to financial tracking system
- Database schema created with transactions, categories, user profiles
- Full React frontend with 5 main pages built
- Backend API with reporting endpoints implemented
- Fixed TypeScript compilation issues and import paths
- Application successfully deployed and running

## Current Status
✅ **Fully Functional**: The financial tracking application is running and ready for use. Users can:
- Add and manage income/expense transactions
- View dashboard with financial summaries
- Generate category-based reports
- Configure business profile information
- Export data suitable for accountant review

## User Preferences
- Focus on practical financial management features
- Ensure data accuracy for tax reporting
- Clean, professional interface suitable for business use
- Real-time data with no mock/placeholder information