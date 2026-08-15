const express = require('express');
const router = express.Router();
const {
  getAssignmentsByCourse,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment
} = require('../controllers/assignmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.use(protect);

router.get('/course/:courseId', getAssignmentsByCourse);
router.get('/:id', getAssignmentById);
router.post('/', authorize('teacher', 'admin'), createAssignment);
router.put('/:id', authorize('teacher', 'admin'), updateAssignment);
router.delete('/:id', authorize('teacher', 'admin'), deleteAssignment);

module.exports = router;
