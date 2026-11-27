const express = require('express');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, findByIdOr404 } = require('../httpError');

const router = express.Router();

// GET /api/enrollments -> every enrollment with student and course details
router.get('/', async (req, res) => {
  const enrollments = await Enrollment.find().populate('student').populate('course').sort({ createdAt: -1 });
  res.json(enrollments.filter((e) => e.student && e.course));
});

// POST /api/enrollments  body: { studentId: <student _id>, courseId: <course _id> }
router.post('/', async (req, res) => {
  const { studentId, courseId } = req.body ?? {};
  const details = {};
  if (!studentId) details.studentId = 'Please select a student';
  if (!courseId) details.courseId = 'Please select a course';
  if (Object.keys(details).length) {
    throw new HttpError(400, 'Please select both a student and a course', details);
  }

  // Referential integrity: both sides must exist.
  const student = await findByIdOr404(Student, studentId, 'Student');
  const course = await findByIdOr404(Course, courseId, 'Course');

  if (await Enrollment.exists({ student: student._id, course: course._id })) {
    throw new HttpError(409, `${student.name} is already enrolled in ${course.courseId}`);
  }

  const enrollment = await Enrollment.create({ student: student._id, course: course._id });
  res.status(201).json({
    message: `${student.name} enrolled in ${course.courseId}`,
    enrollment: { ...enrollment.toJSON(), student, course },
  });
});

// DELETE /api/enrollments/:id -> drop a single enrollment
router.delete('/:id', async (req, res) => {
  const enrollment = await findByIdOr404(Enrollment, req.params.id, 'Enrollment');
  await enrollment.deleteOne();
  res.json({ message: 'Enrollment removed', enrollment });
});

module.exports = router;
