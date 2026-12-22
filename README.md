# PayFlow

PayFlow is a full-stack payroll management application. Admins manage employees and run monthly payroll; employees view their salary records and download payslips.

## Features
**Admin**
- Dashboard: active employees, total net pay, payroll status counts and net pay by department
- Add, search, edit and deactivate employees
- Generate monthly payroll, adjust drafts, approve and mark as paid
- Download PDF payslips and export payroll to CSV
- View the audit log

**Employee**
- View own payroll history, download paid payslips and export records to CSV

**General**
- Cookie-based JWT sign-in with role-based access
- Light and dark themes, responsive layout, animations with reduced-motion support

## Technologies
- **Frontend:** React 18, Vite, CSS
- **Backend:** Node.js, Express 5, MongoDB with Mongoose
- **Security and validation:** JWT, bcryptjs, Helmet, CORS, rate limiting, Zod
- **PDF generation:** PDFKit

## Architecture
```mermaid
flowchart LR
  A[React client] -->|/api requests with cookie| B[Express routes]
  B --> C[Auth, role and validation middleware]
  C --> D[Controllers and services]
  D --> E[(MongoDB)]
```
Payroll moves through three stages: **draft → approved → paid**.

```
client/   React frontend
server/   config, controllers, middleware, models, routes, services, validators
```

## Setup
You need Node.js (a current LTS release) and a MongoDB database (local or Atlas).

```bash
git clone <your-repository-url>
cd <repository-folder>
cd server && npm install
cd ../client && npm install
```

Create `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=15m
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose_at_least_12_characters
```

Create the admin account:
```bash
cd server
npm run seed:admin
```

## Running the application
Use two terminals:
```bash
cd server && npm run dev
```
```bash
cd client && npm run dev
```
Open http://localhost:5173 and sign in with your admin account.

## Screenshots
| Sign in | Dashboard |
|---|---|
| ![Sign in](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Employees | Payroll (dark mode) |
|---|---|
| ![Employees](screenshots/employees.png) | ![Payroll](screenshots/payroll.png) |

## AI development experience with Code0
Code0 was used as an AI-assisted development tool during selected stages of BeyondMarks development. It supported project planning, initial setup, API development, and architectural review.

### Specific Code0-Assisted Development Activities

1. **Project Planning and Architecture:** Used Code0 to discuss the project idea, explore suitable technologies, and review the initial application structure.

2. **Project Setup and Git Integration:** Used Code0 to inspect the project structure, review `.gitignore`, and assist with initial Git operations.

3. **Assessment API Development:** Used Code0 to generate the initial Assessment API code in a copyable format, as it could not execute the required shell commands directly. The code was manually integrated into the project and subsequently reviewed and improved.

4. **AI Evaluation Architecture Review:** Used Code0 to review the evaluation architecture and provide feedback on technical decisions and implementation complexity.

The suggestions and generated code were reviewed and verified through implementation, application execution, API testing, and database checks. Further details are available in `DEVELOPMENT_LOG.md`.

### Other AI Development Assistance

ChatGPT and Claude were also used for implementation guidance, code generation, debugging, API integration, architecture discussions, and testing throughout the development process.