const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema(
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
      required: [true, 'Please add an assignment title'],
      trim: true
    },
    description: {
      type: String,
      required: [true, 'Please provide assignment instructions or description']
    },
    dueDate: {
      type: Date,
      required: [true, 'Please set a due date']
    },
    totalMarks: {
      type: Number,
      default: 100,
      min: [1, 'Total marks must be at least 1']
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Assignment', assignmentSchema);
