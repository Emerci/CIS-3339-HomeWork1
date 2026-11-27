import { ref } from 'vue';
import { defineStore } from 'pinia';

/** App-wide toast messages (success / error), shown by ToastContainer.vue. */
export const useNotificationsStore = defineStore('notifications', () => {
  const toasts = ref([]);
  let nextId = 1;

  function dismiss(id) {
    toasts.value = toasts.value.filter((toast) => toast.id !== id);
  }

  function push(type, message, timeout = type === 'error' ? 7000 : 4000) {
    const id = nextId++;
    // Keep at most 3 on screen so they never cover the page.
    toasts.value = [...toasts.value, { id, type, message }].slice(-3);
    setTimeout(() => dismiss(id), timeout);
  }

  const success = (message) => push('success', message);
  const error = (message) => push('error', message);

  return { toasts, push, success, error, dismiss };
});
