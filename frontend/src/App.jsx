import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetails from './pages/CourseDetails';
import CourseLearn from './pages/CourseLearn';
import CertificateView from './pages/CertificateView';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageUsers from './pages/admin/ManageUsers';
import ManageCourses from './pages/admin/ManageCourses';
import ManageEnrollments from './pages/admin/ManageEnrollments';
import AdminReports from './pages/admin/AdminReports';

// Teacher Pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import MyCourses from './pages/teacher/MyCourses';
import CourseEditor from './pages/teacher/CourseEditor';
import LessonManager from './pages/teacher/LessonManager';
import AssignmentManager from './pages/teacher/AssignmentManager';
import SubmissionsGrade from './pages/teacher/SubmissionsGrade';
import QuizManager from './pages/teacher/QuizManager';
import TeacherStudents from './pages/teacher/TeacherStudents';

// Student Pages
import StudentDashboard from './pages/student/StudentDashboard';
import MyEnrolledCourses from './pages/student/MyEnrolledCourses';
import StudentAssignments from './pages/student/StudentAssignments';
import StudentQuizzes from './pages/student/StudentQuizzes';
import StudentResults from './pages/student/StudentResults';
import StudentCertificates from './pages/student/StudentCertificates';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/courses/:id" element={<CourseDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/certificate/:id" element={<CertificateView />} />
          <Route path="/certificate/verify/:certCode" element={<CertificateView />} />

          {/* Student Classroom Route (Dedicated Immersive Classroom View) */}
          <Route path="/student/learn/:courseId" element={<CourseLearn />} />

          {/* Protected Student Portal */}
          <Route element={<ProtectedRoute allowedRoles={['student']} />}>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/my-courses" element={<MyEnrolledCourses />} />
            <Route path="/student/assignments" element={<StudentAssignments />} />
            <Route path="/student/quizzes" element={<StudentQuizzes />} />
            <Route path="/student/results" element={<StudentResults />} />
            <Route path="/student/certificates" element={<StudentCertificates />} />
          </Route>

          {/* Protected Teacher Portal */}
          <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
            <Route path="/teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="/teacher/courses" element={<MyCourses />} />
            <Route path="/teacher/courses/new" element={<CourseEditor />} />
            <Route path="/teacher/courses/edit/:id" element={<CourseEditor />} />
            <Route path="/teacher/lessons/:courseId" element={<LessonManager />} />
            <Route path="/teacher/assignments" element={<AssignmentManager />} />
            <Route path="/teacher/submissions/:assignmentId" element={<SubmissionsGrade />} />
            <Route path="/teacher/quizzes" element={<QuizManager />} />
            <Route path="/teacher/students" element={<TeacherStudents />} />
          </Route>

          {/* Protected Admin Portal */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<ManageUsers />} />
            <Route path="/admin/courses" element={<ManageCourses />} />
            <Route path="/admin/enrollments" element={<ManageEnrollments />} />
            <Route path="/admin/reports" element={<AdminReports />} />
          </Route>

          {/* Shared Authenticated Profile Route */}
          <Route element={<ProtectedRoute allowedRoles={['student', 'teacher', 'admin']} />}>
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Fallback to Home */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
