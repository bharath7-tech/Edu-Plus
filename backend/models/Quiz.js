const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: [true, 'Please add question text'],
    trim: true
  },
  options: {
    type: [String],
    validate: [
      (val) => val.length >= 2,
      'Each question must have at least 2 options'
    ],
    required: true
  },
  correctAnswer: {
    type: Number, // 0-based index of options array
    required: [true, 'Please specify the correct answer index'],
    min: 0
  },
  marks: {
    type: Number,
    default: 5,
    min: 1
  }
});

const quizSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: true
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    title: {
      type: String,
      required: [true, 'Please add a quiz title'],
      trim: true
    },
    description: {
      type: String,
      default: ''
    },
    questions: [questionSchema],
    totalMarks: {
      type: Number,
      default: 0
    },
    timeLimitMinutes: {
      type: Number,
      default: 15
    }
  },
  {
    timestamps: true
  }
);

// Auto-calculate totalMarks before saving
quizSchema.pre('save', function (next) {
  if (this.questions && this.questions.length > 0) {
    this.totalMarks = this.questions.reduce((acc, q) => acc + (q.marks || 0), 0);
  }
  next();
});

module.exports = mongoose.model('Quiz', quizSchema);
