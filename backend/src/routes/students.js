const express = require('express');
const Student = require('../models/Student');
const Enrollment = require('../models/Enrollment');
const { HttpError, findByIdOr404 } = require('../httpError');

const router = express.Router();

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/students?search=jo  -> all students, or those whose name contains / ID equals the search text
router.get('/', async (req, res) => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const filter = search
    ? { $or: [{ name: { $regex: escapeRegex(search), $options: 'i' } }, { studentId: search }] }
    : {};
  const students = await Student.find(filter).sort({ name: 1, studentId: 1 }).collation({ locale: 'en' });
  res.json(students);
});

// GET /api/students/:id -> one student plus the courses they are enrolled in
router.get('/:id', async (req, res) => {
  const student = await findByIdOr404(Student, req.params.id, 'Student');
  const enrollments = await Enrollment.find({ student: student._id }).populate('course');
  res.json({
    ...student.toJSON(),
    courses: enrollments.filter((e) => e.course).map((e) => e.course),
  });
});

// POST /api/students
router.post('/', async (req, res) => {
  const { name, studentId, phone, zip } = req.body ?? {};
  const data = { name, studentId: studentId == null ? studentId : String(studentId), phone, zip };

  // Friendly early check; the unique index is still the real guarantee (handled in errorHandler).
  if (data.studentId && (await Student.exists({ studentId: data.studentId.trim() }))) {
    throw new HttpError(409, `A student with ID ${data.studentId.trim()} already exists`, {
      studentId: 'This student ID is already in use',
    });
  }

  const student = await Student.create(data);
  res.status(201).json({ message: 'Student added successfully', student });
});

// DELETE /api/students/:id -> deletes the student AND all of their enrollments
router.delete('/:id', async (req, res) => {
  const student = await findByIdOr404(Student, req.params.id, 'Student');
  await student.deleteOne();
  const { deletedCount } = await Enrollment.deleteMany({ student: student._id });
  res.json({ message: 'Student deleted successfully', student, deletedEnrollments: deletedCount });
});

module.exports = router;
