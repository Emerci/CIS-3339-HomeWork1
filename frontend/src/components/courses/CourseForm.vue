<script setup>
import { reactive, ref } from 'vue';
import FormField from '@/components/ui/FormField.vue';
import { useCoursesStore } from '@/stores/courses';
import { useNotificationsStore } from '@/stores/notifications';
import { validateCourse } from '@/utils/validation';

const coursesStore = useCoursesStore();
const notifications = useNotificationsStore();

const form = reactive({ courseId: '', name: '' });
const errors = ref({});
const formError = ref('');
const submitting = ref(false);

async function handleSubmit() {
  formError.value = '';
  errors.value = validateCourse(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const message = await coursesStore.addCourse({ courseId: form.courseId.trim(), name: form.name.trim() });
    notifications.success(`${message}: ${form.courseId.trim().toUpperCase()}`);
    form.courseId = '';
    form.name = '';
  } catch (error) {
    errors.value = error.details ?? {};
    formError.value = error.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="card" aria-labelledby="add-course-heading">
    <div class="card__header">
      <h2 id="add-course-heading">Add a course</h2>
    </div>
    <form class="form" novalidate @submit.prevent="handleSubmit">
      <FormField
        id="course-id"
        v-model="form.courseId"
        label="Course ID"
        :error="errors.courseId"
        hint="e.g. CIS 3339 — must be unique"
        required
        autocomplete="off"
        maxlength="20"
      />
      <FormField
        id="course-name"
        v-model="form.name"
        label="Course name"
        :error="errors.name"
        required
        autocomplete="off"
        maxlength="150"
        placeholder="Enterprise Applications Development"
      />
      <p v-if="formError" class="field__error" role="alert">{{ formError }}</p>
      <div class="form-actions">
        <button type="submit" class="btn btn--primary" :disabled="submitting">
          {{ submitting ? 'Adding…' : 'Add course' }}
        </button>
      </div>
    </form>
  </section>
</template>
