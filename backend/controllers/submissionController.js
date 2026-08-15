const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const Notification = require('../models/Notification');

// @desc    Submit or update assignment solution
// @route   POST /api/submissions
// @access  Private/Student
const submitAssignment = async (req, res, next) => {
  try {
    const { assignmentId, fileUrl, textContent } = req.body;

    if (!assignmentId) {
      return res.status(400).json({
        success: false,
        message: 'Assignment ID is required'
      });
    }

    if (!fileUrl && !textContent) {
      return res.status(400).json({
        success: false,
        message: 'Please provide either a submission link/file or text content'
      });
    }

    const assignment = await Assignment.findById(assignmentId).populate('course');
    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    const isLate = new Date() > new Date(assignment.dueDate);

    let submission = await Submission.findOne({
      assignment: assignmentId,
      student: req.user._id
    });

    if (submission) {
      submission.fileUrl = fileUrl || submission.fileUrl;
      submission.textContent = textContent || submission.textContent;
      submission.submittedAt = new Date();
      submission.status = isLate ? 'late' : 'submitted';
      await submission.save();
    } else {
      submission = await Submission.create({
        assignment: assignmentId,
        student: req.user._id,
        fileUrl: fileUrl || '',
        textContent: textContent || '',
        submittedAt: new Date(),
        status: isLate ? 'late' : 'submitted'
      });
    }

    // Notify teacher
    await Notification.create({
      user: assignment.teacher,
      title: 'New Assignment Submission',
      message: `${req.user.name} submitted assignment "${assignment.title}".`,
      type: 'assignment',
      link: `/teacher/assignments`
    });

    res.status(201).json({
      success: true,
      message: 'Assignment submitted successfully',
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all submissions for an assignment
// @route   GET /api/submissions/assignment/:assignmentId
// @access  Private/Teacher, Admin
const getSubmissionsByAssignment = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ assignment: req.params.assignmentId })
      .populate('student', 'name email profileImage phone')
      .populate('assignment', 'title totalMarks dueDate')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current student's submissions across all assignments
// @route   GET /api/submissions/my-submissions
// @access  Private/Student
const getMySubmissions = async (req, res, next) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate({
        path: 'assignment',
        populate: { path: 'course', select: 'title thumbnail' }
      })
      .sort({ submittedAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Grade a student submission & give feedback
// @route   PUT /api/submissions/:id/grade
// @access  Private/Teacher, Admin
const gradeSubmission = async (req, res, next) => {
  try {
    const { marks, feedback } = req.body;

    if (marks === undefined || marks === null) {
      return res.status(400).json({
        success: false,
        message: 'Marks are required to grade submission'
      });
    }

    const submission = await Submission.findById(req.params.id)
      .populate('assignment')
      .populate('student', 'name email');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission record not found'
      });
    }

    if (marks > submission.assignment.totalMarks) {
      return res.status(400).json({
        success: false,
        message: `Marks cannot exceed total marks (${submission.assignment.totalMarks})`
      });
    }

    submission.marks = Number(marks);
    submission.feedback = feedback || '';
    submission.status = 'graded';
    await submission.save();

    // Send Notification to student with grade and feedback
    await Notification.create({
      user: submission.student._id,
      title: 'Assignment Graded! 📊',
      message: `Your submission for "${submission.assignment.title}" received ${marks}/${submission.assignment.totalMarks} marks.${feedback ? ` Feedback: "${feedback}"` : ''}`,
      type: 'assignment',
      link: `/student/assignments`
    });

    res.status(200).json({
      success: true,
      message: 'Submission graded successfully',
      data: submission
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitAssignment,
  getSubmissionsByAssignment,
  getMySubmissions,
  gradeSubmission
};
