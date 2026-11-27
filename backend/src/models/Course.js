const mongoose = require('mongoose');

// Normalize course IDs so "cis  3339" and "CIS 3339" are treated as the same course.
function normalizeCourseId(value) {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ').toUpperCase() : value;
}

const courseSchema = new mongoose.Schema(
  {
    courseId: {
      type: String,
      required: [true, 'Course ID is required'],
      set: normalizeCourseId,
      match: [/^[A-Z0-9][A-Z0-9 -]{1,19}$/, 'Course ID must be 2-20 letters, digits, spaces or dashes (e.g. CIS 3339)'],
    },
    name: {
      type: String,
      required: [true, 'Course name is required'],
      trim: true,
      maxlength: [150, 'Course name must be 150 characters or fewer'],
    },
  },
  { timestamps: true }
);

courseSchema.index({ courseId: 1 }, { unique: true });

const Course = mongoose.model('Course', courseSchema);
Course.normalizeCourseId = normalizeCourseId;

module.exports = Course;
