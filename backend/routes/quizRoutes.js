const express = require('express');
const router = express.Router();
const {
  getQuizzesByCourse,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getMyQuizResults,
  getQuizResultsByQuiz
} = require('../controllers/quizController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/results/my-results', authorize('student'), getMyQuizResults);
router.get('/results/quiz/:quizId', authorize('teacher', 'admin'), getQuizResultsByQuiz);

router.get('/course/:courseId', getQuizzesByCourse);
router.get('/:id', getQuizById);
router.post('/', authorize('teacher', 'admin'), createQuiz);
router.put('/:id', authorize('teacher', 'admin'), updateQuiz);
router.delete('/:id', authorize('teacher', 'admin'), deleteQuiz);
router.post('/:id/submit', authorize('student'), submitQuiz);

module.exports = router;
