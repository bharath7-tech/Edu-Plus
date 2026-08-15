const express = require('express');
const router = express.Router();
const {
  getLessonsByCourse,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson
} = require('../controllers/lessonController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/course/:courseId', getLessonsByCourse);
router.get('/:id', getLessonById);
router.post('/', authorize('teacher', 'admin'), createLesson);
router.put('/:id', authorize('teacher', 'admin'), updateLesson);
router.delete('/:id', authorize('teacher', 'admin'), deleteLesson);

module.exports = router;
