const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');

// @desc    Get all courses with search, filter, and sorting
// @route   GET /api/courses
// @access  Public
const getCourses = async (req, res, next) => {
  try {
    const {
      search,
      category,
      level,
      priceType, // 'free', 'paid', or 'all'
      sort,      // 'newest', 'price-low', 'price-high', 'title'
      published,
      page = 1,
      limit = 12
    } = req.query;

    const query = {};

    // Filter published status (by default return published courses for public view)
    if (published !== undefined) {
      query.published = published === 'true';
    } else {
      // If student/guest, only show published
      if (!req.user || req.user.role === 'student') {
        query.published = true;
      }
    }

    // Category filter
    if (category && category !== 'All' && category !== 'all') {
      query.category = category;
    }

    // Level filter
    if (level && level !== 'All' && level !== 'all') {
      query.level = level;
    }

    // Price filter
    if (priceType === 'free') {
      query.price = 0;
    } else if (priceType === 'paid') {
      query.price = { $gt: 0 };
    }

    // Search query (title or description)
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort order
    let sortOption = { createdAt: -1 }; // default newest
    if (sort === 'price-low') {
      sortOption = { price: 1 };
    } else if (sort === 'price-high') {
      sortOption = { price: -1 };
    } else if (sort === 'title') {
      sortOption = { title: 1 };
    }

    const totalCourses = await Course.countDocuments(query);
    const courses = await Course.find(query)
      .populate('teacher', 'name email profileImage')
      .populate({
        path: 'lessons',
        select: '_id title duration order'
      })
      .sort(sortOption)
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    // Append enrollment count to each course
    const coursesWithStats = await Promise.all(
      courses.map(async (c) => {
        const enrollmentCount = await Enrollment.countDocuments({ course: c._id });
        const courseObj = c.toObject();
        courseObj.enrollmentCount = enrollmentCount;
        courseObj.lessonCount = c.lessons ? c.lessons.length : 0;
        return courseObj;
      })
    );

    res.status(200).json({
      success: true,
      totalCourses,
      totalPages: Math.ceil(totalCourses / limit),
      currentPage: Number(page),
      data: coursesWithStats
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single course by ID
// @route   GET /api/courses/:id
// @access  Public
const getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id)
      .populate('teacher', 'name email profileImage bio')
      .populate({
        path: 'lessons',
        select: '_id title description duration order videoUrl documentUrl'
      });

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const enrollmentCount = await Enrollment.countDocuments({ course: course._id });
    const courseObj = course.toObject();
    courseObj.enrollmentCount = enrollmentCount;
    courseObj.lessonCount = course.lessons ? course.lessons.length : 0;

    res.status(200).json({
      success: true,
      data: courseObj
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new course
// @route   POST /api/courses
// @access  Private/Teacher, Admin
const createCourse = async (req, res, next) => {
  try {
    const { title, description, category, thumbnail, price, level, duration, published } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title, description, and category'
      });
    }

    const course = await Course.create({
      title,
      description,
      category,
      thumbnail: thumbnail || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
      price: price !== undefined ? Number(price) : 0,
      level: level || 'Beginner',
      duration: duration || '4 weeks',
      published: published !== undefined ? published : true,
      teacher: req.user._id
    });

    const populatedCourse = await Course.findById(course._id).populate('teacher', 'name email profileImage');

    res.status(201).json({
      success: true,
      message: 'Course created successfully',
      data: populatedCourse
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a course
// @route   PUT /api/courses/:id
// @access  Private/Teacher, Admin
const updateCourse = async (req, res, next) => {
  try {
    let course = await Course.findById(req.params.id);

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
        message: 'Not authorized to update this course'
      });
    }

    course = await Course.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('teacher', 'name email profileImage');

    res.status(200).json({
      success: true,
      message: 'Course updated successfully',
      data: course
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a course
// @route   DELETE /api/courses/:id
// @access  Private/Teacher, Admin
const deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);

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
        message: 'Not authorized to delete this course'
      });
    }

    // Also delete associated lessons and enrollments
    await Lesson.deleteMany({ course: course._id });
    await Enrollment.deleteMany({ course: course._id });
    await Course.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Course and associated lessons deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get courses created by current logged in teacher
// @route   GET /api/courses/teacher/my-courses
// @access  Private/Teacher
const getTeacherCourses = async (req, res, next) => {
  try {
    const courses = await Course.find({ teacher: req.user._id })
      .populate('teacher', 'name email profileImage')
      .populate({
        path: 'lessons',
        select: '_id title duration order'
      })
      .sort({ createdAt: -1 });

    const coursesWithStats = await Promise.all(
      courses.map(async (c) => {
        const enrollmentCount = await Enrollment.countDocuments({ course: c._id });
        const courseObj = c.toObject();
        courseObj.enrollmentCount = enrollmentCount;
        courseObj.lessonCount = c.lessons ? c.lessons.length : 0;
        return courseObj;
      })
    );

    res.status(200).json({
      success: true,
      count: coursesWithStats.length,
      data: coursesWithStats
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCourses,
  getCourseById,
  createCourse,
  updateCourse,
  deleteCourse,
  getTeacherCourses
};
