<script setup>
import { ref } from 'vue';
import { useStudentsStore } from '@/stores/students';
import { useNotificationsStore } from '@/stores/notifications';

const studentsStore = useStudentsStore();
const notifications = useNotificationsStore();
const term = ref(studentsStore.searchTerm);
const error = ref('');

async function handleSearch() {
  error.value = '';
  if (!term.value.trim()) {
    error.value = 'Enter a name or student ID to search';
    return;
  }
  try {
    await studentsStore.search(term.value);
  } catch (e) {
    notifications.error(`Search failed: ${e.message}`);
  }
}

function clear() {
  term.value = '';
  error.value = '';
  studentsStore.clearSearch();
}
</script>

<template>
  <form class="inline-form" role="search" novalidate @submit.prevent="handleSearch">
    <div class="field">
      <label for="student-search">Search by name or student ID</label>
      <input
        id="student-search"
        v-model="term"
        type="search"
        placeholder="e.g. John or 1001"
        :aria-invalid="error ? 'true' : 'false'"
        :aria-describedby="error ? 'student-search-error' : undefined"
      />
      <span v-if="error" id="student-search-error" class="field__error">{{ error }}</span>
    </div>
    <button type="submit" class="btn btn--primary" :disabled="studentsStore.searching">
      {{ studentsStore.searching ? 'Searching…' : 'Search' }}
    </button>
    <button v-if="studentsStore.isSearchActive" type="button" class="btn btn--secondary" @click="clear">Show all</button>
  </form>
</template>
