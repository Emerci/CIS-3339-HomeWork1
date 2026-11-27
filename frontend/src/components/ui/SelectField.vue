<script setup>
import { computed } from 'vue';

defineOptions({ inheritAttrs: false });

const model = defineModel({ type: String, default: '' });
const props = defineProps({
  id: { type: String, required: true },
  label: { type: String, required: true },
  /** Array of { value, label } */
  options: { type: Array, required: true },
  placeholder: { type: String, default: '-- Select --' },
  error: { type: String, default: '' },
  required: { type: Boolean, default: false },
});

const describedBy = computed(() => (props.error ? `${props.id}-error` : undefined));
</script>

<template>
  <div class="field">
    <label :for="id">
      {{ label }}<span v-if="required" class="field__required" aria-hidden="true"> *</span>
    </label>
    <select
      :id="id"
      v-model="model"
      :required="required"
      :aria-invalid="error ? 'true' : 'false'"
      :aria-describedby="describedBy"
      v-bind="$attrs"
    >
      <option value="" disabled>{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <span v-if="error" :id="`${id}-error`" class="field__error">{{ error }}</span>
  </div>
</template>
