// Client-side checks that mirror the Mongoose schemas, so users get instant feedback.
// The server still validates everything; these are only for convenience.

export function validateStudent({ name, studentId, phone, zip }) {
  const errors = {};
  if (!name.trim()) errors.name = 'Name is required';
  else if (name.trim().length > 100) errors.name = 'Name must be 100 characters or fewer';

  if (!studentId.trim()) errors.studentId = 'Student ID is required';
  else if (!/^\d{1,10}$/.test(studentId.trim())) errors.studentId = 'Student ID must be 1-10 digits';

  const digits = phone.replace(/\D/g, '');
  if (!phone.trim()) errors.phone = 'Phone number is required';
  else if (!/^[0-9()+.\-\s]+$/.test(phone.trim()) || digits.length < 7 || digits.length > 15)
    errors.phone = 'Phone must contain 7-15 digits (e.g. 555-1234)';

  if (!zip.trim()) errors.zip = 'ZIP code is required';
  else if (!/^\d{5}(-\d{4})?$/.test(zip.trim())) errors.zip = 'ZIP code must be 5 digits (e.g. 77001)';

  return errors;
}

export function validateCourse({ courseId, name }) {
  const errors = {};
  const id = courseId.trim().replace(/\s+/g, ' ').toUpperCase();
  if (!id) errors.courseId = 'Course ID is required';
  else if (!/^[A-Z0-9][A-Z0-9 -]{1,19}$/.test(id))
    errors.courseId = 'Use 2-20 letters, digits, spaces or dashes (e.g. CIS 3339)';

  if (!name.trim()) errors.name = 'Course name is required';
  else if (name.trim().length > 150) errors.name = 'Course name must be 150 characters or fewer';

  return errors;
}
