<script setup>
import { RouterLink } from 'vue-router';

defineProps({
  courses: { type: Array, required: true },
  busyId: { type: String, default: null },
});
defineEmits(['delete']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">All courses</caption>
      <thead>
        <tr>
          <th scope="col">Course ID</th>
          <th scope="col">Name</th>
          <th scope="col">Enrolled</th>
          <th scope="col" class="actions"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="course in courses" :key="course._id">
          <td data-label="Course ID"><strong>{{ course.courseId }}</strong></td>
          <td data-label="Name">{{ course.name }}</td>
          <td data-label="Enrolled">
            <RouterLink
              :to="{ path: '/enrollments', query: { course: course._id } }"
              class="badge"
              :aria-label="`View ${course.enrollmentCount} enrolled students in ${course.courseId}`"
            >
              {{ course.enrollmentCount }} {{ course.enrollmentCount === 1 ? 'student' : 'students' }}
            </RouterLink>
          </td>
          <td class="actions">
            <button
              type="button"
              class="btn btn--danger btn--small"
              :disabled="busyId === course._id"
              :aria-label="`Delete course ${course.courseId}`"
              @click="$emit('delete', course)"
            >
              {{ busyId === course._id ? 'Deleting…' : 'Delete' }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.badge {
  text-decoration: none;
}
.badge:hover {
  text-decoration: underline;
}
</style>
