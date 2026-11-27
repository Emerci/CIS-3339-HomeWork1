<script setup>
import { onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import EnrollmentForm from '@/components/enrollments/EnrollmentForm.vue';
import CourseRoster from '@/components/enrollments/CourseRoster.vue';
import { useStudentsStore } from '@/stores/students';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';

const route = useRoute();
const router = useRouter();
const studentsStore = useStudentsStore();
const coursesStore = useCoursesStore();
const enrollmentsStore = useEnrollmentsStore();

onMounted(async () => {
  await Promise.all([studentsStore.fetchStudents(), coursesStore.fetchCourses()]);
  // Support links like /enrollments?course=<id> (used on the Courses page) and page refreshes.
  const fromUrl = typeof route.query.course === 'string' ? route.query.course : '';
  const courseId = fromUrl || enrollmentsStore.rosterCourseId;
  if (courseId && coursesStore.findCourse(courseId)) {
    enrollmentsStore.fetchRoster(courseId);
  } else {
    enrollmentsStore.fetchRoster('');
  }
});

// Keep the selected roster course in the URL so it survives a refresh.
watch(
  () => enrollmentsStore.rosterCourseId,
  (id) => {
    if ((route.query.course ?? '') !== id) {
      router.replace({ query: id ? { course: id } : {} });
    }
  }
);
</script>

<template>
  <div>
    <header class="page-header">
      <h1>Enrollments</h1>
      <p>Enroll students in courses and view each course’s roster.</p>
    </header>

    <div class="grid grid--sidebar">
      <EnrollmentForm />
      <CourseRoster />
    </div>
  </div>
</template>
