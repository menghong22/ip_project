<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useLabStore } from '@/stores/labStore'

const store = useLabStore()

onMounted(() => {
  if (store.equipment.length === 0) {
    void store.fetchAll()
  }
})
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <strong>Lab Equipment Lending (M1)</strong>
      <nav class="nav">
        <RouterLink to="/">Catalog</RouterLink>
        <RouterLink to="/my-loans">My Loans</RouterLink>
        <RouterLink to="/assistant">Assistant Dashboard</RouterLink>
      </nav>
      <label class="role-switch">
        Role:
        <select v-model="store.currentRole">
          <option value="student">Student</option>
          <option value="lab_assistant">Lab Assistant</option>
        </select>
      </label>
    </header>
    <main class="content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.shell { max-width: 960px; margin: 0 auto; padding: 1.5rem; font-family: system-ui, sans-serif; }
.topbar { display: flex; gap: 1rem; align-items: center; justify-content: space-between; flex-wrap: wrap; border-bottom: 1px solid #ddd; padding-bottom: 0.75rem; }
.nav { display: flex; gap: 1rem; }
.content { margin-top: 1.25rem; }
</style>