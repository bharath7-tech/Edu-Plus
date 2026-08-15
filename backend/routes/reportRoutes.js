const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getTeacherStats,
  getStudentStats
} = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/admin', authorize('admin'), getAdminStats);
router.get('/teacher', authorize('teacher'), getTeacherStats);
router.get('/student', authorize('student'), getStudentStats);

module.exports = router;
