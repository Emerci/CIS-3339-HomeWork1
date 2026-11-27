<script setup>
import { reactive, ref } from 'vue';
import FormField from '@/components/ui/FormField.vue';
import { useStudentsStore } from '@/stores/students';
import { useNotificationsStore } from '@/stores/notifications';
import { validateStudent } from '@/utils/validation';

const studentsStore = useStudentsStore();
const notifications = useNotificationsStore();

const emptyForm = () => ({ name: '', studentId: '', phone: '', zip: '' });
const form = reactive(emptyForm());
const errors = ref({});
const formError = ref('');
const submitting = ref(false);

async function handleSubmit() {
  formError.value = '';
  errors.value = validateStudent(form);
  if (Object.keys(errors.value).length) return;

  submitting.value = true;
  try {
    const message = await studentsStore.addStudent({
      name: form.name.trim(),
      studentId: form.studentId.trim(),
      phone: form.phone.trim(),
      zip: form.zip.trim(),
    });
    notifications.success(`${message}: ${form.name.trim()} (${form.studentId.trim()})`);
    Object.assign(form, emptyForm());
  } catch (error) {
    // Show server-side field errors (e.g. duplicate ID) next to the right input.
    errors.value = error.details ?? {};
    formError.value = error.message;
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <section class="card" aria-labelledby="add-student-heading">
    <div class="card__header">
      <h2 id="add-student-heading">Add a student</h2>
    </div>
    <form class="form" novalidate @submit.prevent="handleSubmit">
      <FormField id="student-name" v-model="form.name" label="Name" :error="errors.name" required autocomplete="off" maxlength="100" />
      <FormField
        id="student-id"
        v-model="form.studentId"
        label="Student ID"
        :error="errors.studentId"
        hint="Digits only, must be unique"
        required
        inputmode="numeric"
        autocomplete="off"
        maxlength="10"
      />
      <FormField id="student-phone" v-model="form.phone" label="Phone" type="tel" :error="errors.phone" required placeholder="555-1234" autocomplete="off" />
      <FormField id="student-zip" v-model="form.zip" label="ZIP code" :error="errors.zip" required inputmode="numeric" placeholder="77001" autocomplete="off" maxlength="10" />

      <p v-if="formError" class="field__error" role="alert">{{ formError }}</p>
      <div class="form-actions">
        <button type="submit" class="btn btn--primary" :disabled="submitting">
          {{ submitting ? 'Adding…' : 'Add student' }}
        </button>
      </div>
    </form>
  </section>
</template>
