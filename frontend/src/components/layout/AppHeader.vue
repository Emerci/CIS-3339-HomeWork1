<script setup>
import { RouterLink } from 'vue-router';

const links = [
  { to: '/students', label: 'Students' },
  { to: '/courses', label: 'Courses' },
  { to: '/enrollments', label: 'Enrollments' },
];
</script>

<template>
  <header class="app-header">
    <div class="container app-header__inner">
      <RouterLink to="/students" class="brand">
        <img src="/favicon.svg" alt="" width="28" height="28" />
        <span>Student Management</span>
      </RouterLink>
      <nav aria-label="Main navigation">
        <ul class="nav-list">
          <li v-for="link in links" :key="link.to">
            <!-- RouterLink adds aria-current="page" to the active link automatically -->
            <RouterLink :to="link.to" class="nav-link">{{ link.label }}</RouterLink>
          </li>
        </ul>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  background: #0f1b3d;
  color: #fff;
}
.app-header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  color: #fff;
  font-weight: 700;
  font-size: 1.1rem;
  text-decoration: none;
  border-radius: 6px;
}
.nav-list {
  display: flex;
  gap: 0.25rem;
  list-style: none;
  margin: 0;
  padding: 0;
}
.nav-link {
  display: block;
  padding: 0.45rem 0.85rem;
  border-radius: 8px;
  color: #c9d4f0;
  text-decoration: none;
  font-weight: 600;
}
.nav-link:hover {
  color: #fff;
  background: rgb(255 255 255 / 8%);
}
.nav-link.router-link-active {
  color: #fff;
  background: rgb(255 255 255 / 16%);
}
@media (max-width: 480px) {
  .app-header nav,
  .nav-list {
    width: 100%;
  }
  .nav-list li {
    flex: 1;
  }
  .nav-link {
    text-align: center;
    padding: 0.45rem 0.4rem;
  }
}
</style>
