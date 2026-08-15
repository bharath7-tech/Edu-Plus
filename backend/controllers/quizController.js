const Quiz = require('../models/Quiz');
const QuizResult = require('../models/QuizResult');
const Course = require('../models/Course');
const Notification = require('../models/Notification');
const Enrollment = require('../models/Enrollment');

// @desc    Get all quizzes for a course
// @route   GET /api/quizzes/course/:courseId
// @access  Private
const getQuizzesByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const quizzes = await Quiz.find({ course: courseId })
      .populate('teacher', 'name email')
      .sort({ createdAt: -1 });

    // If user is a student, strip correct answers from questions
    const isStudent = req.user.role === 'student';
    const sanitizedQuizzes = quizzes.map((quiz) => {
      const quizObj = quiz.toObject();
      if (isStudent && quizObj.questions) {
        quizObj.questions = quizObj.questions.map((q) => {
          const { correctAnswer, ...safeQuestion } = q;
          return safeQuestion;
        });
      }
      return quizObj;
    });

    res.status(200).json({
      success: true,
      count: sanitizedQuizzes.length,
      data: sanitizedQuizzes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single quiz by ID (sanitized for students)
// @route   GET /api/quizzes/:id
// @access  Private
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('course', 'title category teacher')
      .populate('teacher', 'name email');

    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    const quizObj = quiz.toObject();

    // Security: Strip correct answers if caller is a student
    if (req.user.role === 'student' && quizObj.questions) {
      quizObj.questions = quizObj.questions.map((q) => {
        const { correctAnswer, ...safeQuestion } = q;
        return safeQuestion;
      });
    }

    res.status(200).json({
      success: true,
      data: quizObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new quiz
// @route   POST /api/quizzes
// @access  Private/Teacher, Admin
const createQuiz = async (req, res, next) => {
  try {
    const { course: courseId, title, description, questions, timeLimitMinutes } = req.body;

    if (!courseId || !title || !questions || !questions.length) {
      return res.status(400).json({
        success: false,
        message: 'Please provide course, title, and at least one question'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to create quiz for this course'
      });
    }

    const totalMarks = questions.reduce((acc, q) => acc + (Number(q.marks) || 5), 0);

    const quiz = await Quiz.create({
      course: courseId,
      teacher: req.user._id,
      title,
      description: description || '',
      questions,
      totalMarks,
      timeLimitMinutes: timeLimitMinutes || 15
    });

    // Notify enrolled students
    const enrollments = await Enrollment.find({ course: courseId });
    const notificationPromises = enrollments.map((enr) =>
      Notification.create({
        user: enr.student,
        title: 'New Quiz Available 🎯',
        message: `A new quiz "${title}" is ready in "${course.title}". Test your knowledge!`,
        type: 'quiz',
        link: `/student/quizzes`
      })
    );
    await Promise.all(notificationPromises);

    res.status(201).json({
      success: true,
      message: 'Quiz created successfully',
      data: quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a quiz
// @route   PUT /api/quizzes/:id
// @access  Private/Teacher, Admin
const updateQuiz = async (req, res, next) => {
  try {
    let quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    if (quiz.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to edit this quiz'
      });
    }

    if (req.body.questions && req.body.questions.length > 0) {
      req.body.totalMarks = req.body.questions.reduce((acc, q) => acc + (Number(q.marks) || 5), 0);
    }

    quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Quiz updated successfully',
      data: quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a quiz
// @route   DELETE /api/quizzes/:id
// @access  Private/Teacher, Admin
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    if (quiz.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this quiz'
      });
    }

    await QuizResult.deleteMany({ quiz: quiz._id });
    await Quiz.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit quiz answers and get automatic evaluation
// @route   POST /api/quizzes/:id/submit
// @access  Private/Student
const submitQuiz = async (req, res, next) => {
  try {
    const { answers } = req.body; // Array of selected option indices: [{ questionIndex: 0, selectedOption: 2 }] or [2, 0, 1]

    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'Quiz not found'
      });
    }

    let totalScore = 0;
    const evaluatedAnswers = [];

    quiz.questions.forEach((q, idx) => {
      let selectedOpt = null;

      if (Array.isArray(answers)) {
        if (typeof answers[0] === 'object' && answers[0] !== null) {
          const matchedAnswer = answers.find((a) => a.questionIndex === idx);
          selectedOpt = matchedAnswer ? matchedAnswer.selectedOption : null;
        } else {
          selectedOpt = answers[idx] !== undefined ? answers[idx] : null;
        }
      }

      const isCorrect = Number(selectedOpt) === Number(q.correctAnswer);
      const marksEarned = isCorrect ? (q.marks || 5) : 0;
      totalScore += marksEarned;

      evaluatedAnswers.push({
        questionIndex: idx,
        questionText: q.questionText,
        selectedOption: selectedOpt,
        correctOption: q.correctAnswer,
        isCorrect,
        marksEarned
      });
    });

    const percentage = quiz.totalMarks > 0
      ? Math.round((totalScore / quiz.totalMarks) * 100)
      : 0;

    // Save quiz result
    const quizResult = await QuizResult.create({
      quiz: quiz._id,
      course: quiz.course,
      student: req.user._id,
      score: totalScore,
      totalMarks: quiz.totalMarks,
      percentage,
      answers: evaluatedAnswers,
      completedAt: new Date()
    });

    // Notify student about result
    await Notification.create({
      user: req.user._id,
      title: 'Quiz Result Published! 📈',
      message: `You scored ${totalScore}/${quiz.totalMarks} (${percentage}%) in "${quiz.title}".`,
      type: 'quiz',
      link: `/student/results`
    });

    res.status(200).json({
      success: true,
      message: `Quiz evaluated. You scored ${totalScore} out of ${quiz.totalMarks} (${percentage}%)`,
      data: quizResult
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student's quiz results
// @route   GET /api/quizzes/results/my-results
// @access  Private/Student
const getMyQuizResults = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ student: req.user._id })
      .populate('quiz', 'title totalMarks')
      .populate('course', 'title thumbnail category')
      .sort({ completedAt: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all results for a course quiz (Teacher/Admin)
// @route   GET /api/quizzes/results/quiz/:quizId
// @access  Private/Teacher, Admin
const getQuizResultsByQuiz = async (req, res, next) => {
  try {
    const results = await QuizResult.find({ quiz: req.params.quizId })
      .populate('student', 'name email profileImage phone')
      .sort({ score: -1, completedAt: -1 });

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getQuizzesByCourse,
  getQuizById,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  submitQuiz,
  getMyQuizResults,
  getQuizResultsByQuiz
};
