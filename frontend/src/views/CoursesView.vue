<script setup>
import { onMounted } from 'vue';
import CourseForm from '@/components/courses/CourseForm.vue';
import CourseTable from '@/components/courses/CourseTable.vue';
import StatusMessage from '@/components/ui/StatusMessage.vue';
import { useCoursesStore } from '@/stores/courses';
import { useNotificationsStore } from '@/stores/notifications';

const coursesStore = useCoursesStore();
const notifications = useNotificationsStore();

onMounted(() => coursesStore.fetchCourses());

async function handleDelete(course) {
  const warning = course.enrollmentCount
    ? ` ${course.enrollmentCount} enrollment(s) in this course will also be removed.`
    : '';
  if (!window.confirm(`Delete course ${course.courseId} – ${course.name}?${warning}`)) return;
  try {
    const { deletedEnrollments } = await coursesStore.deleteCourse(course);
    const extra = deletedEnrollments ? ` and ${deletedEnrollments} enrollment(s)` : '';
    notifications.success(`Deleted ${course.courseId}${extra}`);
  } catch (error) {
    notifications.error(`Could not delete ${course.courseId}: ${error.message}`);
    if (error.status === 404) coursesStore.fetchCourses();
  }
}
</script>

<template>
  <div>
    <header class="page-header">
      <h1>Courses</h1>
      <p>Add, list, and remove courses.</p>
    </header>

    <div class="grid grid--sidebar">
      <CourseForm />

      <section class="card" aria-labelledby="course-list-heading">
        <div class="card__header">
          <h2 id="course-list-heading">All courses</h2>
          <span v-if="!coursesStore.loading && !coursesStore.loadError" class="card__subtitle">
            {{ coursesStore.count }} {{ coursesStore.count === 1 ? 'course' : 'courses' }}
          </span>
        </div>

        <StatusMessage v-if="coursesStore.loading && coursesStore.count === 0" variant="loading" message="Loading courses…" />
        <StatusMessage
          v-else-if="coursesStore.loadError"
          variant="error"
          :message="`Could not load courses: ${coursesStore.loadError}`"
          @retry="coursesStore.fetchCourses()"
        />
        <StatusMessage v-else-if="coursesStore.count === 0" message="No courses yet. Add one using the form." />
        <CourseTable v-else :courses="coursesStore.courses" :busy-id="coursesStore.deletingId" @delete="handleDelete" />
      </section>
    </div>
  </div>
</template>
