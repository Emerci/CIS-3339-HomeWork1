import { request } from './http';

export const studentsApi = {
  list: (search = '') => request(`/students${search ? `?search=${encodeURIComponent(search)}` : ''}`),
  create: (student) => request('/students', { method: 'POST', body: student }),
  remove: (id) => request(`/students/${id}`, { method: 'DELETE' }),
};

export const coursesApi = {
  list: () => request('/courses'),
  create: (course) => request('/courses', { method: 'POST', body: course }),
  remove: (id) => request(`/courses/${id}`, { method: 'DELETE' }),
  roster: (id) => request(`/courses/${id}/students`),
};

export const enrollmentsApi = {
  create: (studentId, courseId) => request('/enrollments', { method: 'POST', body: { studentId, courseId } }),
  remove: (id) => request(`/enrollments/${id}`, { method: 'DELETE' }),
};
