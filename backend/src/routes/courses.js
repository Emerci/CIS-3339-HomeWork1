const express = require('express');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { HttpError, findByIdOr404 } = require('../httpError');

const router = express.Router();

// GET /api/courses -> all courses, each with the number of enrolled students
router.get('/', async (req, res) => {
  const [courses, counts] = await Promise.all([
    Course.find().sort({ courseId: 1 }),
    Enrollment.aggregate([{ $group: { _id: '$course', count: { $sum: 1 } } }]),
  ]);
  const countByCourse = new Map(counts.map((c) => [String(c._id), c.count]));
  res.json(courses.map((course) => ({ ...course.toJSON(), enrollmentCount: countByCourse.get(String(course._id)) ?? 0 })));
});

// GET /api/courses/:id/students -> the course roster
router.get('/:id/students', async (req, res) => {
  const course = await findByIdOr404(Course, req.params.id, 'Course');
  const enrollments = await Enrollment.find({ course: course._id }).populate('student');
  const students = enrollments
    .filter((e) => e.student) // defensive: skip anything orphaned
    .map((e) => ({ ...e.student.toJSON(), enrollmentId: e._id, enrolledAt: e.createdAt }))
    .sort((a, b) => a.name.localeCompare(b.name));
  res.json({ course, students });
});

// POST /api/courses
router.post('/', async (req, res) => {
  const { courseId, name } = req.body ?? {};
  const normalizedId = Course.normalizeCourseId(courseId);

  if (normalizedId && (await Course.exists({ courseId: normalizedId }))) {
    throw new HttpError(409, `Course ${normalizedId} already exists`, {
      courseId: 'This course ID is already in use',
    });
  }

  const course = await Course.create({ courseId, name });
  res.status(201).json({ message: 'Course added successfully', course: { ...course.toJSON(), enrollmentCount: 0 } });
});

// DELETE /api/courses/:id -> deletes the course AND all of its enrollments
router.delete('/:id', async (req, res) => {
  const course = await findByIdOr404(Course, req.params.id, 'Course');
  await course.deleteOne();
  const { deletedCount } = await Enrollment.deleteMany({ course: course._id });
  res.json({ message: 'Course deleted successfully', course, deletedEnrollments: deletedCount });
});

module.exports = router;
