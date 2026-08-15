# 🎓 EduPulse LMS - Complete Full-Stack Learning Management System

> **A Production-Quality, College Final-Year & Capstone Project Web Application**  
> Built with **React.js (Vite)**, **Node.js / Express.js**, **MongoDB (Mongoose)**, **JWT Authentication**, and **Role-Based Access Control (RBAC)**.

---

## 🌟 Key Project Highlights

- **Three Distinct User Portals**: Complete role separation for **Admin**, **Teacher (Faculty)**, and **Student**.
- **Secure Authentication**: Password hashing with `bcryptjs`, stateless JSON Web Tokens (`jsonwebtoken`), and route authorization middlewares.
- **Interactive Video Classroom**: Modular curriculum player with YouTube & video streaming, lesson checklists, and downloadable documentation.
- **Real-Time Progress Tracking**: Dynamic progress calculation with animated progress bars (0% → 100%).
- **Assignment System**: Coursework creation, file/URL submission by students, and teacher grading with custom feedback.
- **Timed Auto-Evaluated Quizzes**: Dynamic multi-choice question builder for teachers, countdown timer, immediate server-side auto-scoring, and detailed question breakdown without leaking answers beforehand.
- **Verifiable Certificates**: Automatic generation upon 100% course completion with printable template, unique certificate ID, and public verification endpoint.
- **Real-Time Notifications**: Instant alerts for student enrollments, assignment releases, grading feedback, and certificate awards.
- **Interactive Analytics Dashboards**: Integrated Chart.js charts for enrollment trends, user demographics, and course performance.
- **Modern Responsive Design**: Vanilla CSS system with smooth transitions, modals, alerts, badges, and responsive tables.

---

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router DOM v6, Axios, Lucide Icons, Chart.js, React-ChartJS-2 |
| **Backend** | Node.js, Express.js, JWT, bcryptjs, CORS, Morgan, Dotenv, Multer |
| **Database** | MongoDB & Mongoose ODM (configured for local MongoDB or MongoDB Atlas) |
| **Styling** | Vanilla CSS with custom tokens, responsive flex/grid layouts, and printable certificate media styles |

---

## 📁 Complete Folder Structure

```
LMS-Project/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection logic & logging
│   ├── controllers/
│   │   ├── authController.js     # Register, login, profile, password change
│   │   ├── userController.js     # Admin user management & role switcher
│   │   ├── courseController.js   # Course CRUD, filtering, search, sorting
│   │   ├── lessonController.js   # Modular lessons CRUD with enrollment check
│   │   ├── enrollmentController.js# Student enrollment & duplicate prevention
│   │   ├── progressController.js # Real-time progress calculation & certificate trigger
│   │   ├── assignmentController.js# Coursework management & alerts
│   │   ├── submissionController.js# Student submissions & teacher grading
│   │   ├── quizController.js     # Quiz creation, answer sanitization, auto-evaluation
│   │   ├── notificationController.js# Notification feeds & read markers
│   │   ├── certificateController.js # Verification, generation & printing
│   │   └── reportController.js   # Analytics chart datasets for Admin/Teacher/Student
│   ├── middleware/
│   │   ├── authMiddleware.js     # Bearer token verification & user injection
│   │   ├── roleMiddleware.js     # Role authorization guard (student, teacher, admin)
│   │   └── errorMiddleware.js    # 404 & Centralized Error Handler
│   ├── models/
│   │   ├── User.js               # User schema with bcrypt pre-save hook
│   │   ├── Course.js             # Course schema with virtual lessons
│   │   ├── Lesson.js             # Lesson schema with ordering
│   │   ├── Enrollment.js         # Enrollment schema with unique compound index
│   │   ├── Progress.js           # Progress schema with completedLessons array
│   │   ├── Assignment.js         # Assignment schema with due dates & marks
│   │   ├── Submission.js         # Student submission schema with status & feedback
│   │   ├── Quiz.js               # Multi-choice quiz schema with answer keys
│   │   ├── QuizResult.js         # Evaluated student quiz attempt schema
│   │   ├── Notification.js       # User notification feed schema
│   │   └── Certificate.js        # Verifiable completion certificate schema
│   ├── routes/                   # Express router endpoints
│   ├── utils/
│   │   ├── generateToken.js      # JWT generator
│   │   └── seedData.js           # Database seed script with demo data
│   ├── uploads/                  # Uploaded attachments directory
│   ├── .env                      # Environment configuration
│   ├── package.json
│   └── server.js                 # Express server entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/           # Reusable UI (Navbar, Footer, Sidebar, Cards, Modals, Progress)
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # Global user state, token persistence, role helpers
│   │   ├── pages/
│   │   │   ├── Home.jsx          # Public landing page with hero, features & course catalog
│   │   │   ├── Courses.jsx       # Search & filter directory
│   │   │   ├── CourseDetails.jsx # Curriculum overview & enrollment CTA
│   │   │   ├── CourseLearn.jsx   # Flagship video player, progress bar, tasks & quizzes
│   │   │   ├── CertificateView.jsx# Printable diploma template with verification ID
│   │   │   ├── Login.jsx         # Authentication screen with 1-click viva demo fill
│   │   │   ├── Register.jsx      # Student & Teacher registration
│   │   │   ├── Profile.jsx       # Personal profile & security settings
│   │   │   ├── admin/            # Admin dashboard, users table, courses, enrollments, reports
│   │   │   ├── teacher/          # Teacher dashboard, curriculum editor, assignments, quiz builder
│   │   │   └── student/          # Student dashboard, my courses, assignments, quizzes, results
│   │   ├── services/
│   │   │   └── api.js            # Axios client with JWT interceptors
│   │   ├── App.jsx               # React Router configuration
│   │   ├── main.jsx              # DOM mount
│   │   └── index.css             # Master CSS design system
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── README.md
└── .gitignore
```

---

## ⚡ Default Demo Accounts (Viva & Testing)

The seed script pre-populates these ready-to-use accounts:

| Role | Email Address | Password | Privileges |
|---|---|---|---|
| **Admin** | `admin@lms.com` | `Admin@123` | Full access: user management, role switcher, system analytics, catalog audit |
| **Teacher** | `teacher@lms.com` | `Teacher@123` | Course authoring, lesson uploads, assignment creation & grading, quiz builder |
| **Student** | `student@lms.com` | `Student@123` | Browse catalog, enroll in courses, watch lessons, submit tasks, take quizzes |

*(Tip: The Login page features 1-click demo buttons to automatically populate these credentials for quick demonstrations!)*

---

## 🚀 Step-by-Step Installation & Setup

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher installed)
- **MongoDB** running locally on default port `27017` or a MongoDB Atlas URI.

---

### 2. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd LMS-Project/backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables in `backend/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/LMSDB
   JWT_SECRET=lms_super_secret_jwt_key_2026_academic_project
   NODE_ENV=development
   ```
4. **Seed Database** with sample users, courses, lessons, assignments, and quizzes:
   ```bash
   npm run seed
   ```
5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The backend will start at `http://localhost:5000` with MongoDB connected.*

---

### 3. Frontend Setup
1. Open a second terminal and navigate to the frontend directory:
   ```bash
   cd LMS-Project/frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
4. Open your browser and visit: **`http://localhost:5173`**

---

## 📡 RESTful API Documentation

All API endpoints return uniform JSON responses:
`{ "success": true, "data": ... }` or `{ "success": false, "message": "Error details" }`

### Authentication & Profile (`/api/auth`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new Student or Teacher |
| `POST` | `/api/auth/login` | Public | Authenticate user & receive JWT token |
| `GET` | `/api/auth/me` | Private | Get authenticated user profile |
| `PUT` | `/api/auth/profile` | Private | Update user details (name, phone, bio, avatar) |
| `PUT` | `/api/auth/change-password` | Private | Change password with current password verification |

### Course Catalog (`/api/courses`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/courses` | Public | List courses with search, category, level, price & sorting |
| `GET` | `/api/courses/:id` | Public | Get full course details & syllabus outline |
| `POST` | `/api/courses` | Teacher/Admin | Create new course curriculum |
| `PUT` | `/api/courses/:id` | Teacher/Admin | Update course metadata |
| `DELETE` | `/api/courses/:id` | Teacher/Admin | Delete course & cascade lessons/enrollments |
| `GET` | `/api/courses/teacher/my-courses` | Teacher | Get courses created by authenticated teacher |

### Lessons & Curriculum (`/api/lessons`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/lessons/course/:courseId` | Enrolled / Teacher / Admin | Get lessons (student access checked against enrollment) |
| `GET` | `/api/lessons/:id` | Private | Get single lesson details |
| `POST` | `/api/lessons` | Teacher/Admin | Add new lesson with video/documentation |
| `PUT` | `/api/lessons/:id` | Teacher/Admin | Edit lesson details |
| `DELETE` | `/api/lessons/:id` | Teacher/Admin | Delete lesson from syllabus |

### Enrollments & Progress (`/api/enrollments`, `/api/progress`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/enrollments` | Student | Enroll in a course (with duplicate prevention) |
| `GET` | `/api/enrollments/my-courses` | Student | Get all courses enrolled by student with progress |
| `GET` | `/api/enrollments/check/:courseId` | Private | Check if user is enrolled in course |
| `GET` | `/api/progress/course/:courseId` | Student | Get lesson completion checklist |
| `POST` | `/api/progress/toggle-lesson` | Student | Toggle lesson complete (auto-triggers certificate at 100%) |

### Assignments & Grading (`/api/assignments`, `/api/submissions`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/assignments/course/:courseId` | Private | Get assignments for course |
| `POST` | `/api/assignments` | Teacher/Admin | Create coursework with due date & total marks |
| `POST` | `/api/submissions` | Student | Submit solution link / notes |
| `GET` | `/api/submissions/assignment/:id` | Teacher/Admin | Get all student submissions for an assignment |
| `PUT` | `/api/submissions/:id/grade` | Teacher/Admin | Award marks and provide feedback |

### Quizzes & Evaluation (`/api/quizzes`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/quizzes/course/:courseId` | Private | Get quizzes (answers stripped for students) |
| `POST` | `/api/quizzes` | Teacher/Admin | Create multi-choice quiz with answer keys |
| `POST` | `/api/quizzes/:id/submit` | Student | Server-side auto evaluation & score computation |
| `GET` | `/api/quizzes/results/my-results` | Student | Get student's quiz history & breakdown |
| `GET` | `/api/quizzes/results/quiz/:quizId` | Teacher/Admin | View all student submissions for a quiz |

### Certificates & Verification (`/api/certificates`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/certificates/student/my-certificates` | Student | Get all earned certificates |
| `GET` | `/api/certificates/:id` | Public | Get certificate by Database ID |
| `GET` | `/api/certificates/verify/:certCode` | Public | Verify authenticity by certificate ID (e.g. `LMS-XXXX`) |

### Admin User Management (`/api/users`)
| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/users` | Admin | List all users with search & role filter |
| `POST` | `/api/users` | Admin | Create user account |
| `PUT` | `/api/users/:id` | Admin | Update user profile |
| `PUT` | `/api/users/:id/role` | Admin | Change user role (`student`, `teacher`, `admin`) |
| `DELETE` | `/api/users/:id` | Admin | Remove user from system |

---

## 🎓 Viva & Project Presentation Defense Guide

When demonstrating this project to university evaluators or external examiners, highlight the following design decisions:

1. **Why JWT and not Session Cookies?**
   - JWT tokens are stateless, scalable across distributed servers, and allow seamless integration across web and mobile clients without server session storage overhead.
2. **How does Role-Based Access Control (RBAC) work?**
   - Implemented at both backend (`roleMiddleware.js`) and frontend (`ProtectedRoute.jsx`). The backend strictly enforces authorization on every single API route so client-side tampering is impossible.
3. **How is Quiz Cheating Prevented?**
   - When students request `/api/quizzes/:id`, the backend dynamically sanitizes the question payload by stripping out `correctAnswer`. The answers are only validated on the server during the `POST /submit` endpoint.
4. **How are Certificates Generated and Verified?**
   - When a student checks off all lessons in a course, the progress controller automatically generates a unique alphanumeric hash ID (`LMS-CERT-XXXXX`). Anyone with the certificate code can publicly verify its authenticity via `/certificate/verify/:certCode`.
#   E d u P l u s - L M S  
 #   E d u P l u s - L M S  
 #   E d u P l u s - L M S  
 