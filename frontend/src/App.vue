<script setup>
import { RouterView } from 'vue-router';
import AppHeader from '@/components/layout/AppHeader.vue';
import ToastContainer from '@/components/layout/ToastContainer.vue';
</script>

<template>
  <a class="skip-link" href="#main">Skip to main content</a>
  <AppHeader />
  <main id="main" class="container page" tabindex="-1">
    <RouterView />
  </main>
  <footer class="container app-footer">CIS 3339 · Student Management System</footer>
  <ToastContainer />
</template>

<style scoped>
.skip-link {
  position: absolute;
  left: 0.5rem;
  top: -3rem;
  padding: 0.5rem 0.9rem;
  background: var(--color-primary);
  color: #fff;
  border-radius: 6px;
  z-index: 100;
}
.skip-link:focus {
  top: 0.5rem;
}
main:focus {
  outline: none;
}
.app-footer {
  padding-bottom: 2rem;
  color: var(--color-muted);
  font-size: 0.85rem;
}
</style>
