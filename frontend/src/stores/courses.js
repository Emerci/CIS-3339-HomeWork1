import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { coursesApi } from '@/api';
import { useEnrollmentsStore } from './enrollments';

/**
 * Shared course state. Used by the Courses view (add/list/delete)
 * and by the Enrollments view (course dropdowns).
 */
export const useCoursesStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);
  const loadError = ref('');
  const deletingId = ref(null);

  const count = computed(() => courses.value.length);

  async function fetchCourses() {
    loading.value = true;
    loadError.value = '';
    try {
      courses.value = await coursesApi.list();
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  function findCourse(id) {
    return courses.value.find((course) => course._id === id);
  }

  async function addCourse(payload) {
    const { course, message } = await coursesApi.create(payload);
    courses.value = [...courses.value, course].sort((a, b) => a.courseId.localeCompare(b.courseId));
    return message;
  }

  async function deleteCourse(course) {
    deletingId.value = course._id;
    try {
      const result = await coursesApi.remove(course._id);
      courses.value = courses.value.filter((c) => c._id !== course._id);
      useEnrollmentsStore().handleCourseDeleted(course._id);
      return result;
    } finally {
      deletingId.value = null;
    }
  }

  /** Keeps the "Students" count column correct after enrolling / unenrolling. */
  function adjustEnrollmentCount(courseId, delta) {
    const course = findCourse(courseId);
    if (course) course.enrollmentCount = Math.max(0, (course.enrollmentCount ?? 0) + delta);
  }

  return {
    courses,
    loading,
    loadError,
    deletingId,
    count,
    fetchCourses,
    findCourse,
    addCourse,
    deleteCourse,
    adjustEnrollmentCount,
  };
});
