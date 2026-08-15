const express = require('express');
const router = express.Router();
const {
  getProgress,
  toggleLessonComplete
} = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/course/:courseId', authorize('student', 'teacher', 'admin'), getProgress);
router.post('/toggle-lesson', authorize('student'), toggleLessonComplete);

module.exports = router;
