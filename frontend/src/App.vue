<script setup lang="ts">
import { onMounted } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useLabStore } from '@/stores/labStore'

const auth = useAuthStore()
const store = useLabStore()
const router = useRouter()

onMounted(() => {
  if (store.equipment.length === 0) {
    void store.fetchAll()
  }
})

async function handleLogout() {
  auth.logout()
  await router.push('/')
}
</script>

<template>
  <div class="shell">
    <header class="topbar">
      <strong>LabLend</strong>
      <nav class="nav">
        <RouterLink to="/">Catalog</RouterLink>
        <RouterLink v-if="auth.isAuthenticated" to="/my-loans">My Loans</RouterLink>
        <RouterLink v-if="auth.isStaff" to="/assistant">Assistant Dashboard</RouterLink>
      </nav>
      <div class="auth-controls">
        <template v-if="auth.isAuthenticated">
          <span class="user-badge">{{ auth.user?.name }} ({{ auth.user?.role }})</span>
          <button type="button" @click="handleLogout">Logout</button>
        </template>
        <RouterLink v-else to="/login">Sign in</RouterLink>
      </div>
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
.auth-controls { display: flex; gap: 0.75rem; align-items: center; }
.user-badge { font-size: 0.9rem; color: #555; }
.content { margin-top: 1.25rem; }
</style>