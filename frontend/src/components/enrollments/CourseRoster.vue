<script setup>
import { computed } from 'vue';
import SelectField from '@/components/ui/SelectField.vue';
import StatusMessage from '@/components/ui/StatusMessage.vue';
import StudentTable from '@/components/students/StudentTable.vue';
import { useCoursesStore } from '@/stores/courses';
import { useEnrollmentsStore } from '@/stores/enrollments';
import { useNotificationsStore } from '@/stores/notifications';

const coursesStore = useCoursesStore();
const enrollmentsStore = useEnrollmentsStore();
const notifications = useNotificationsStore();

const courseOptions = computed(() =>
  coursesStore.courses.map((c) => ({ value: c._id, label: `${c.name} (${c.courseId})` }))
);

// Choosing a course in the dropdown loads its roster from the server.
const selectedCourseId = computed({
  get: () => enrollmentsStore.rosterCourseId,
  set: (id) => enrollmentsStore.fetchRoster(id),
});

const selectedCourse = computed(() => coursesStore.findCourse(enrollmentsStore.rosterCourseId));
const caption = computed(() => (selectedCourse.value ? `Students in ${selectedCourse.value.courseId}` : 'Students'));

async function handleUnenroll(entry) {
  const courseLabel = selectedCourse.value?.courseId ?? 'this course';
  if (!window.confirm(`Remove ${entry.name} from ${courseLabel}?`)) return;
  try {
    await enrollmentsStore.unenroll(entry);
    notifications.success(`${entry.name} removed from ${courseLabel}`);
  } catch (error) {
    notifications.error(`Could not remove enrollment: ${error.message}`);
  }
}
</script>

<template>
  <section class="card" aria-labelledby="roster-heading">
    <div class="card__header">
      <h2 id="roster-heading">Students in course</h2>
      <span v-if="enrollmentsStore.rosterLoaded && !enrollmentsStore.rosterLoading" class="card__subtitle">
        {{ enrollmentsStore.roster.length }} enrolled
      </span>
    </div>

    <div class="stack">
      <div class="inline-form">
        <SelectField
          id="roster-course"
          v-model="selectedCourseId"
          label="Select a course"
          :options="courseOptions"
          :placeholder="coursesStore.loading ? 'Loading courses…' : '-- Select course --'"
          :disabled="coursesStore.loading && courseOptions.length === 0"
        />
        <button
          type="button"
          class="btn btn--secondary"
          :disabled="!enrollmentsStore.rosterCourseId || enrollmentsStore.rosterLoading"
          @click="enrollmentsStore.fetchRoster(enrollmentsStore.rosterCourseId)"
        >
          Refresh list
        </button>
      </div>

      <div aria-live="polite">
        <StatusMessage v-if="!enrollmentsStore.rosterCourseId" message="Select a course to see its enrolled students." />
        <StatusMessage v-else-if="enrollmentsStore.rosterLoading" variant="loading" message="Loading enrolled students…" />
        <StatusMessage
          v-else-if="enrollmentsStore.rosterError"
          variant="error"
          :message="`Could not load students: ${enrollmentsStore.rosterError}`"
          @retry="enrollmentsStore.fetchRoster(enrollmentsStore.rosterCourseId)"
        />
        <StatusMessage v-else-if="enrollmentsStore.roster.length === 0" message="No students are enrolled in this course yet." />
        <StudentTable
          v-else
          :students="enrollmentsStore.roster"
          :caption="caption"
          :busy-id="enrollmentsStore.removingId"
          action-label="Unenroll"
          @action="handleUnenroll"
        />
      </div>
    </div>
  </section>
</template>
