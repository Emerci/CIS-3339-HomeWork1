import { ref } from 'vue';
import { defineStore } from 'pinia';
import { coursesApi, enrollmentsApi } from '@/api';
import { useCoursesStore } from './courses';

/** Enrollment actions plus the currently displayed course roster. */
export const useEnrollmentsStore = defineStore('enrollments', () => {
  const rosterCourseId = ref('');
  const roster = ref([]); // students enrolled in rosterCourseId
  const rosterLoading = ref(false);
  const rosterError = ref('');
  const rosterLoaded = ref(false);
  const enrolling = ref(false);
  const removingId = ref(null);

  async function fetchRoster(courseId) {
    rosterCourseId.value = courseId;
    rosterError.value = '';
    if (!courseId) {
      roster.value = [];
      rosterLoaded.value = false;
      return;
    }
    rosterLoading.value = true;
    try {
      const { students } = await coursesApi.roster(courseId);
      if (rosterCourseId.value === courseId) roster.value = students; // ignore stale responses
      rosterLoaded.value = true;
    } catch (error) {
      rosterError.value = error.message;
      roster.value = [];
    } finally {
      rosterLoading.value = false;
    }
  }

  async function enroll(studentId, courseId) {
    enrolling.value = true;
    try {
      const { message } = await enrollmentsApi.create(studentId, courseId);
      useCoursesStore().adjustEnrollmentCount(courseId, +1);
      if (rosterCourseId.value === courseId) await fetchRoster(courseId);
      return message;
    } finally {
      enrolling.value = false;
    }
  }

  async function unenroll(entry) {
    removingId.value = entry.enrollmentId;
    try {
      await enrollmentsApi.remove(entry.enrollmentId);
      roster.value = roster.value.filter((s) => s.enrollmentId !== entry.enrollmentId);
      useCoursesStore().adjustEnrollmentCount(rosterCourseId.value, -1);
    } finally {
      removingId.value = null;
    }
  }

  function removeStudentFromRoster(studentId) {
    roster.value = roster.value.filter((s) => s._id !== studentId);
  }

  function handleCourseDeleted(courseId) {
    if (rosterCourseId.value === courseId) {
      rosterCourseId.value = '';
      roster.value = [];
      rosterLoaded.value = false;
    }
  }

  return {
    rosterCourseId,
    roster,
    rosterLoading,
    rosterError,
    rosterLoaded,
    enrolling,
    removingId,
    fetchRoster,
    enroll,
    unenroll,
    removeStudentFromRoster,
    handleCourseDeleted,
  };
});
