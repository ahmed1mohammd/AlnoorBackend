# Alnoor Quran Academy Backend

REST API backend for a Quran memorization academy built with Node.js, Express, MongoDB, and Mongoose.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your values:
   ```bash
   cp .env.example .env
   ```
3. (Optional) Seed the initial admin account and default packages:
   ```bash
   npm run seed:admin
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

## API Endpoints (`/api/v1`)

### Auth
- `POST /api/v1/auth/login` — Admin / Teacher login (`phone`, `password`)
- `POST /api/v1/auth/student-login` — Student / Guardian phone-only login (`phone`, optional `studentId` when multiple siblings share a phone)
- `GET /api/v1/auth/me` — Authenticated user or student profile

### Admin (`/api/v1/admin`)
- `POST /api/v1/admin/teachers` — Add teacher (`name`, `phone`, `vodafoneCashNumber`)
- `GET /api/v1/admin/teachers` — List teachers
- `PATCH /api/v1/admin/teachers/:id/rate` — Set teacher `ratePerLesson` (EGP)
- `POST /api/v1/admin/students` — Create student
- `GET /api/v1/admin/students` — List students
- `GET /api/v1/admin/students/:id` — Get student
- `PATCH /api/v1/admin/students/:id` — Update student
- `DELETE /api/v1/admin/students/:id` — Delete student
- `PATCH /api/v1/admin/students/:id/assign-teacher` — Assign teacher to student
- `POST /api/v1/admin/packages` — Create package
- `GET /api/v1/admin/packages` — List packages
- `POST /api/v1/admin/subscriptions` — Create subscription
- `GET /api/v1/admin/subscriptions` — List subscriptions
- `POST /api/v1/admin/subscriptions/:id/payments` — Record payment (`amount`, `vodafone_cash` | `instapay`)
- `GET /api/v1/admin/finance/summary` — Finance summary in EGP

### Teacher (`/api/v1/teacher`)
- `GET /api/v1/teacher/students` — My assigned students
- `GET /api/v1/teacher/students/:id` — Student page (profile, reports, growth trend, lessons)
- `POST /api/v1/teacher/lessons` — Create lesson (`meet.google.com` or `zoom.us` link entered once; generates per-student `/l/:joinToken` links)
- `GET /api/v1/teacher/lessons` — My lessons
- `PATCH /api/v1/teacher/lessons/:id/status` — Update lesson status
- `POST /api/v1/teacher/reports` — Add lesson or monthly exam report (`stars`, `note`, `homework`)
- `GET /api/v1/teacher/earnings` — My earnings in EGP

### Student (`/api/v1/student`)
- `GET /api/v1/student/profile` — My profile and subscriptions
- `GET /api/v1/student/ratings` — My ratings and growth trend
- `GET /api/v1/student/homework` — My homework
- `GET /api/v1/student/reports` — My reports

### Lesson Join Redirect
- `GET /l/:joinToken` — Records `clickedAt` and redirects to the lesson's Google Meet / Zoom link
