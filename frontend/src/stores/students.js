import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { studentsApi } from '@/api';
import { useEnrollmentsStore } from './enrollments';
import { useCoursesStore } from './courses';

const byName = (a, b) => a.name.localeCompare(b.name) || a.studentId.localeCompare(b.studentId);

/**
 * Shared student state. Used by the Students view (search/add/delete)
 * and by the Enrollments view (student dropdown).
 */
export const useStudentsStore = defineStore('students', () => {
  const students = ref([]); // every student
  const loading = ref(false);
  const loadError = ref('');

  const searchTerm = ref(''); // last search actually sent to the server
  const searchResults = ref([]);
  const searching = ref(false);
  const deletingId = ref(null);

  const isSearchActive = computed(() => searchTerm.value !== '');
  const visibleStudents = computed(() => (isSearchActive.value ? searchResults.value : students.value));
  const count = computed(() => students.value.length);

  async function fetchStudents() {
    loading.value = true;
    loadError.value = '';
    try {
      students.value = await studentsApi.list();
    } catch (error) {
      loadError.value = error.message;
    } finally {
      loading.value = false;
    }
  }

  /** Searches by name (partial, case-insensitive) or exact student ID. Throws on failure. */
  async function search(term) {
    const trimmed = term.trim();
    if (!trimmed) return clearSearch();
    searching.value = true;
    try {
      searchResults.value = await studentsApi.list(trimmed);
      searchTerm.value = trimmed;
      return searchResults.value;
    } finally {
      searching.value = false;
    }
  }

  function clearSearch() {
    searchTerm.value = '';
    searchResults.value = [];
  }

  /** Throws ApiError (with field details) when the server rejects the student. */
  async function addStudent(payload) {
    const { student, message } = await studentsApi.create(payload);
    students.value = [...students.value, student].sort(byName);
    // If a search is showing, re-run it so the new student appears when it matches.
    if (isSearchActive.value) search(searchTerm.value).catch(() => {});
    return message;
  }

  async function deleteStudent(student) {
    deletingId.value = student._id;
    try {
      const result = await studentsApi.remove(student._id);
      students.value = students.value.filter((s) => s._id !== student._id);
      searchResults.value = searchResults.value.filter((s) => s._id !== student._id);
      // Keep other shared state in sync with the cascade delete done by the server.
      useEnrollmentsStore().removeStudentFromRoster(student._id);
      useCoursesStore().fetchCourses();
      return result;
    } finally {
      deletingId.value = null;
    }
  }

  return {
    students,
    loading,
    loadError,
    searchTerm,
    searchResults,
    searching,
    deletingId,
    isSearchActive,
    visibleStudents,
    count,
    fetchStudents,
    search,
    clearSearch,
    addStudent,
    deleteStudent,
  };
});
