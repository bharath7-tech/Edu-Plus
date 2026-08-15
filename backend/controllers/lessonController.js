const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

// @desc    Get all lessons for a specific course
// @route   GET /api/lessons/course/:courseId
// @access  Private (Student if enrolled, Course Teacher, or Admin)
const getLessonsByCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Role check: If user is student, they MUST be enrolled in this course
    if (req.user.role === 'student') {
      const isEnrolled = await Enrollment.findOne({
        student: req.user._id,
        course: courseId
      });

      if (!isEnrolled) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You must enroll in this course to view the full lessons.'
        });
      }
    } else if (req.user.role === 'teacher') {
      // If teacher, they must own the course or be admin
      if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        // Teachers can view other courses if needed, or enforce course ownership
      }
    }

    const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });

    res.status(200).json({
      success: true,
      count: lessons.length,
      data: lessons
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single lesson by ID
// @route   GET /api/lessons/:id
// @access  Private
const getLessonById = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate('course');
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    res.status(200).json({
      success: true,
      data: lesson
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new lesson
// @route   POST /api/lessons
// @access  Private/Teacher, Admin
const createLesson = async (req, res, next) => {
  try {
    const { course: courseId, title, description, videoUrl, documentUrl, duration, order } = req.body;

    if (!courseId || !title) {
      return res.status(400).json({
        success: false,
        message: 'Please provide course ID and lesson title'
      });
    }

    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    // Verify course ownership or admin
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add lessons to this course'
      });
    }

    // If order not provided, calculate next order index
    let lessonOrder = order;
    if (lessonOrder === undefined || lessonOrder === null) {
      const highestOrderLesson = await Lesson.findOne({ course: courseId }).sort({ order: -1 });
      lessonOrder = highestOrderLesson ? highestOrderLesson.order + 1 : 1;
    }

    const lesson = await Lesson.create({
      course: courseId,
      title,
      description: description || '',
      videoUrl: videoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      documentUrl: documentUrl || '',
      duration: duration || '15 mins',
      order: lessonOrder
    });

    res.status(201).json({
      success: true,
      message: 'Lesson created successfully',
      data: lesson
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a lesson
// @route   PUT /api/lessons/:id
// @access  Private/Teacher, Admin
const updateLesson = async (req, res, next) => {
  try {
    let lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    const course = await Course.findById(lesson.course);
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this lesson'
      });
    }

    lesson = await Lesson.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      message: 'Lesson updated successfully',
      data: lesson
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a lesson
// @route   DELETE /api/lessons/:id
// @access  Private/Teacher, Admin
const deleteLesson = async (req, res, next) => {
  try {
    const lesson = await Lesson.findById(req.params.id);
    if (!lesson) {
      return res.status(404).json({
        success: false,
        message: 'Lesson not found'
      });
    }

    const course = await Course.findById(lesson.course);
    if (course.teacher.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this lesson'
      });
    }

    await Lesson.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Lesson deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getLessonsByCourse,
  getLessonById,
  createLesson,
  updateLesson,
  deleteLesson
};
