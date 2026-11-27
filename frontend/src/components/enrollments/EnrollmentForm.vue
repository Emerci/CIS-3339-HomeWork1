<script setup>
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import SelectField from '@/components/ui/SelectField.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useNotificationsStore } from '@/stores/notifications';

const studentsStore = useStudentsStore();
const coursesStore = useCoursesStore();
const enrollmentsStore = useEnrollmentsStore();
const notifications = useNotificationsStore();

const studentId = ref('');
const courseId = ref('');
const errors = ref({});
const formError = ref('');

// Dropdown options come from data returned by the backend (never hard-coded).
const studentOptions = computed(() =>
  studentsStore.students.map((s) => ({ value: s._id, label: `${s.name} (${s.studentId})` }))
);
const courseOptions = computed(() =>
  coursesStore.courses.map((c) => ({ value: c._id, label: `${c.name} (${c.courseId})` }))
);

const loading = computed(() => studentsStore.loading || coursesStore.loading);
const missingData = computed(() => !loading.value && (studentOptions.value.length === 0 || courseOptions.value.length === 0));

async function handleSubmit() {
  formError.value = '';
  errors.value = {};
  if (!studentId.value) errors.value.studentId = 'Please select a student';
  if (!courseId.value) errors.value.courseId = 'Please select a course';
  if (Object.keys(errors.value).length) return;

  try {
    const message = await enrollmentsStore.enroll(studentId.value, courseId.value);
    notifications.success(message);
    studentId.value = ''; // keep the course selected to quickly enroll more students
  } catch (error) {
    errors.value = error.details ?? {};
    formError.value = error.message;
    // Something we showed no longer exists - refresh both lists.
    if (error.status === 404) {
      studentsStore.fetchStudents();
      coursesStore.fetchCourses();
    }
  }
}
</script>

<template>
  <section class="card" aria-labelledby="enroll-heading">
    <div class="card__header">
      <h2 id="enroll-heading">Enroll a student</h2>
    </div>

    <p v-if="missingData" class="hint-box">
      You need at least one
      <RouterLink v-if="studentOptions.length === 0" to="/students">student</RouterLink>
      <template v-if="studentOptions.length === 0 && courseOptions.length === 0"> and one </template>
      <RouterLink v-if="courseOptions.length === 0" to="/courses">course</RouterLink>
      before you can create an enrollment.
    </p>

    <form class="form" novalidate @submit.prevent="handleSubmit">
      <SelectField
        id="enroll-student"
        v-model="studentId"
        label="Student"
        :options="studentOptions"
        :placeholder="studentsStore.loading ? 'Loading students…' : '-- Select student --'"
        :error="errors.studentId"
        :disabled="studentsStore.loading"
        required
      />
      <SelectField
        id="enroll-course"
        v-model="courseId"
        label="Course"
        :options="courseOptions"
        :placeholder="coursesStore.loading ? 'Loading courses…' : '-- Select course --'"
        :error="errors.courseId"
        :disabled="coursesStore.loading"
        required
      />
      <p v-if="formError" class="field__error" role="alert">{{ formError }}</p>
      <div class="form-actions">
        <button type="submit" class="btn btn--primary" :disabled="enrollmentsStore.enrolling || missingData">
          {{ enrollmentsStore.enrolling ? 'Enrolling…' : 'Enroll student' }}
        </button>
      </div>
    </form>
  </section>
</template>

<style scoped>
.hint-box {
  margin: 0 0 1rem;
  padding: 0.75rem;
  border-radius: 8px;
  background: var(--color-primary-soft);
  font-size: 0.92rem;
}
</style>
