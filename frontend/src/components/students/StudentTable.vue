<script setup>
defineProps({
  students: { type: Array, required: true },
  caption: { type: String, required: true },
  /** _id of the student currently being deleted (disables its button) */
  busyId: { type: String, default: null },
  /** Label for the action button; hide the column when empty */
  actionLabel: { type: String, default: 'Delete' },
});
defineEmits(['action']);
</script>

<template>
  <div class="table-wrap">
    <table class="data-table">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th scope="col">Name</th>
          <th scope="col">Student ID</th>
          <th scope="col">Phone</th>
          <th scope="col">ZIP</th>
          <th v-if="actionLabel" scope="col" class="actions"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.enrollmentId ?? student._id">
          <td data-label="Name">{{ student.name }}</td>
          <td data-label="Student ID" class="mono">{{ student.studentId }}</td>
          <td data-label="Phone" class="mono">{{ student.phone }}</td>
          <td data-label="ZIP" class="mono">{{ student.zip }}</td>
          <td v-if="actionLabel" class="actions">
            <button
              type="button"
              class="btn btn--danger btn--small"
              :disabled="busyId === (student.enrollmentId ?? student._id)"
              :aria-label="`${actionLabel} ${student.name} (${student.studentId})`"
              @click="$emit('action', student)"
            >
              {{ busyId === (student.enrollmentId ?? student._id) ? 'Working…' : actionLabel }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
