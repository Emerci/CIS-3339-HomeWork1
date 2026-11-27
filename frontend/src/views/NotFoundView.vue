<script setup>
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
</script>

<template>
  <section class="card not-found">
    <h1>Page not found</h1>
    <p>
      There is no page at <code>{{ route.fullPath }}</code>.
    </p>
    <RouterLink to="/students" class="btn btn--primary">Go to Students</RouterLink>
  </section>
</template>

<style scoped>
.not-found {
  max-width: 520px;
  margin: 2rem auto;
  text-align: center;
}
.not-found .btn {
  text-decoration: none;
}
</style>
