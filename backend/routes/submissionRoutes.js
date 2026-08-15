const express = require('express');
const router = express.Router();
const {
  submitAssignment,
  getSubmissionsByAssignment,
  getMySubmissions,
  gradeSubmission
} = require('../controllers/submissionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.post('/', authorize('student'), submitAssignment);
router.get('/my-submissions', authorize('student'), getMySubmissions);
router.get('/assignment/:assignmentId', authorize('teacher', 'admin'), getSubmissionsByAssignment);
router.put('/:id/grade', authorize('teacher', 'admin'), gradeSubmission);

module.exports = router;
