const express = require('express');
const router = express.Router();
const {
  enrollCourse,
  getMyEnrollments,
  checkEnrollment,
  getCourseEnrollments,
  getAllEnrollmentsAdmin,
  deleteEnrollment
} = require('../controllers/enrollmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.post('/', authorize('student'), enrollCourse);
router.get('/my-courses', authorize('student'), getMyEnrollments);
router.get('/check/:courseId', checkEnrollment);
router.get('/course/:courseId', authorize('teacher', 'admin'), getCourseEnrollments);
router.get('/admin/all', authorize('admin'), getAllEnrollmentsAdmin);
router.delete('/:id', deleteEnrollment);

module.exports = router;
