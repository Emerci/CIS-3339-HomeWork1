<script setup>
import { computed, onMounted } from 'vue';
import StudentForm from '@/components/students/StudentForm.vue';
import StudentSearch from '@/components/students/StudentSearch.vue';
import StudentTable from '@/components/students/StudentTable.vue';
import StatusMessage from '@/components/ui/StatusMessage.vue';
import { useStudentsStore } from '@/stores/students';
import { useNotificationsStore } from '@/stores/notifications';

const studentsStore = useStudentsStore();
const notifications = useNotificationsStore();

onMounted(() => studentsStore.fetchStudents());

const heading = computed(() =>
  studentsStore.isSearchActive ? `Results for “${studentsStore.searchTerm}”` : 'All students'
);
const subtitle = computed(() => {
  const n = studentsStore.visibleStudents.length;
  return `${n} ${n === 1 ? 'student' : 'students'}`;
});

async function handleDelete(student) {
  if (!window.confirm(`Delete ${student.name} (ID ${student.studentId})? Their enrollments will also be removed.`)) return;
  try {
    const { deletedEnrollments } = await studentsStore.deleteStudent(student);
    const extra = deletedEnrollments ? ` and ${deletedEnrollments} enrollment(s)` : '';
    notifications.success(`Deleted ${student.name}${extra}`);
  } catch (error) {
    notifications.error(`Could not delete ${student.name}: ${error.message}`);
    if (error.status === 404) studentsStore.fetchStudents(); // already gone - refresh the list
  }
}
</script>

<template>
  <div>
    <header class="page-header">
      <h1>Students</h1>
      <p>Search, add, and remove students.</p>
    </header>

    <div class="grid grid--sidebar">
      <StudentForm />

      <section class="card" aria-labelledby="student-list-heading">
        <div class="stack">
          <StudentSearch />
          <div>
            <div class="card__header">
              <h2 id="student-list-heading">{{ heading }}</h2>
              <span v-if="!studentsStore.loading && !studentsStore.loadError" class="card__subtitle">{{ subtitle }}</span>
            </div>

            <StatusMessage v-if="studentsStore.loading" variant="loading" message="Loading students…" />
            <StatusMessage
              v-else-if="studentsStore.loadError"
              variant="error"
              :message="`Could not load students: ${studentsStore.loadError}`"
              @retry="studentsStore.fetchStudents()"
            />
            <StatusMessage
              v-else-if="studentsStore.visibleStudents.length === 0"
              :message="studentsStore.isSearchActive ? 'No student matches your search.' : 'No students yet. Add one using the form.'"
            />
            <StudentTable
              v-else
              :students="studentsStore.visibleStudents"
              :caption="heading"
              :busy-id="studentsStore.deletingId"
              @action="handleDelete"
            />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>
