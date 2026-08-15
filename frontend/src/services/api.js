import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor: attach JWT token to every request if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('lms_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: global error handler
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear token on 401 unauthorized
      // Avoid infinite loop if already on login page
      if (!window.location.pathname.includes('/login')) {
        localStorage.removeItem('lms_token');
        localStorage.removeItem('lms_user');
      }
    }
    return Promise.reject(error);
  }
);

// Auth Services
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data)
};

// User Services (Admin)
export const userService = {
  getUsers: (params) => api.get('/users', { params }),
  getUserById: (id) => api.get(`/users/${id}`),
  createUser: (data) => api.post('/users', data),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  changeRole: (id, role) => api.put(`/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/users/${id}`)
};

// Course Services
export const courseService = {
  getCourses: (params) => api.get('/courses', { params }),
  getCourseById: (id) => api.get(`/courses/${id}`),
  createCourse: (data) => api.post('/courses', data),
  updateCourse: (id, data) => api.put(`/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/courses/${id}`),
  getTeacherCourses: () => api.get('/courses/teacher/my-courses')
};

// Lesson Services
export const lessonService = {
  getLessonsByCourse: (courseId) => api.get(`/lessons/course/${courseId}`),
  getLessonById: (id) => api.get(`/lessons/${id}`),
  createLesson: (data) => api.post('/lessons', data),
  updateLesson: (id, data) => api.put(`/lessons/${id}`, data),
  deleteLesson: (id) => api.delete(`/lessons/${id}`)
};

// Enrollment Services
export const enrollmentService = {
  enroll: (courseId) => api.post('/enrollments', { courseId }),
  getMyEnrollments: () => api.get('/enrollments/my-courses'),
  checkEnrollment: (courseId) => api.get(`/enrollments/check/${courseId}`),
  getCourseEnrollments: (courseId) => api.get(`/enrollments/course/${courseId}`),
  getAllEnrollmentsAdmin: () => api.get('/enrollments/admin/all'),
  deleteEnrollment: (id) => api.delete(`/enrollments/${id}`)
};

// Progress Services
export const progressService = {
  getProgress: (courseId) => api.get(`/progress/course/${courseId}`),
  toggleLesson: (courseId, lessonId) =>
    api.post('/progress/toggle-lesson', { courseId, lessonId })
};

// Assignment & Submission Services
export const assignmentService = {
  getAssignmentsByCourse: (courseId) => api.get(`/assignments/course/${courseId}`),
  getAssignmentById: (id) => api.get(`/assignments/${id}`),
  createAssignment: (data) => api.post('/assignments', data),
  updateAssignment: (id, data) => api.put(`/assignments/${id}`, data),
  deleteAssignment: (id) => api.delete(`/assignments/${id}`),
  submitAssignment: (data) => api.post('/submissions', data),
  getMySubmissions: () => api.get('/submissions/my-submissions'),
  getSubmissionsByAssignment: (assignmentId) =>
    api.get(`/submissions/assignment/${assignmentId}`),
  gradeSubmission: (id, data) => api.put(`/submissions/${id}/grade`, data)
};

// Quiz & Result Services
export const quizService = {
  getQuizzesByCourse: (courseId) => api.get(`/quizzes/course/${courseId}`),
  getQuizById: (id) => api.get(`/quizzes/${id}`),
  createQuiz: (data) => api.post('/quizzes', data),
  updateQuiz: (id, data) => api.put(`/quizzes/${id}`, data),
  deleteQuiz: (id) => api.delete(`/quizzes/${id}`),
  submitQuiz: (id, answers) => api.post(`/quizzes/${id}/submit`, { answers }),
  getMyResults: () => api.get('/quizzes/results/my-results'),
  getQuizResults: (quizId) => api.get(`/quizzes/results/quiz/${quizId}`)
};

// Notification Services
export const notificationService = {
  getMyNotifications: () => api.get('/notifications'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all')
};

// Certificate Services
export const certificateService = {
  getMyCertificates: () => api.get('/certificates/student/my-certificates'),
  getCertificateById: (id) => api.get(`/certificates/${id}`),
  verifyCertificate: (certId) => api.get(`/certificates/verify/${certId}`),
  generateCertificate: (courseId) => api.post(`/certificates/generate/${courseId}`)
};

// Report Services
export const reportService = {
  getAdminStats: () => api.get('/reports/admin'),
  getTeacherStats: () => api.get('/reports/teacher'),
  getStudentStats: () => api.get('/reports/student')
};

export default api;
