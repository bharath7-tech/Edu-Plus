const express = require('express');
const router = express.Router();
const {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getTeacherCourses
} = require('../controllers/courseController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.route('/')
  .get(optionalAuth, getCourses)
  .post(protect, authorize('teacher', 'admin'), createCourse);

router.get('/teacher/my-courses', protect, authorize('teacher'), getTeacherCourses);

router.route('/:id')
  .get(optionalAuth, getCourseById)
  .put(protect, authorize('teacher', 'admin'), updateCourse)
  .delete(protect, authorize('teacher', 'admin'), deleteCourse);

module.exports = router;
