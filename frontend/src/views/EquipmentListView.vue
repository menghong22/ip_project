<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useLabStore } from '@/stores/labStore'

const store = useLabStore()
const selectedCategory = ref<string>('all')
const searchQuery = ref('')

const categories = computed(() => {
  const set = new Set(store.equipment.map((item) => item.category))
  return ['all', ...Array.from(set)]
})

const filteredEquipment = computed(() =>
  store.equipment.filter((item) => {
    const matchesCategory = selectedCategory.value === 'all' || item.category === selectedCategory.value
    const q = searchQuery.value.trim().toLowerCase()
    const matchesQuery =
      !q || item.name.toLowerCase().includes(q) || item.serialNumber.toLowerCase().includes(q)
    return matchesCategory && matchesQuery
  }),
)
</script>

<template>
  <section>
    <h1>Equipment Catalog</h1>

    <div class="filters">
      <input v-model="searchQuery" type="search" placeholder="Search name or serial..." />
      <select v-model="selectedCategory">
        <option v-for="cat in categories" :key="cat" :value="cat">
          {{ cat === 'all' ? 'All Categories' : cat }}
        </option>
      </select>
      <button type="button" @click="store.fetchAll({ simulateError: true })">
        Test Error State
      </button>
    </div>

    <p v-if="store.loading" role="status">Loading equipment inventory...</p>

    <div v-else-if="store.error" class="error-box">
      <p>{{ store.error }}</p>
      <button type="button" @click="store.fetchAll()">Retry</button>
    </div>

    <p v-else-if="filteredEquipment.length === 0" class="empty-box">
      No equipment matches your current filter.
    </p>

    <ul v-else class="grid">
      <li v-for="item in filteredEquipment" :key="item.id" class="card">
        <h3>{{ item.name }}</h3>
        <p class="meta">{{ item.category }} · {{ item.serialNumber }}</p>
        <p>Status: <strong>{{ item.status }}</strong></p>
        <div class="actions">
          <RouterLink :to="`/equipment/${item.id}`">Details</RouterLink>
          <RouterLink v-if="item.status === 'available'" :to="`/equipment/${item.id}/request`">
            Request Loan
          </RouterLink>
        </div>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.filters { display: flex; gap: 0.75rem; margin-bottom: 1rem; flex-wrap: wrap; }
.grid { list-style: none; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 1rem; }
.card { border: 1px solid #ccc; border-radius: 8px; padding: 1rem; }
.meta { color: #555; font-size: 0.9rem; }
.actions { display: flex; gap: 0.75rem; margin-top: 0.75rem; }
.error-box { border: 1px solid #c0392b; background: #fdecea; padding: 1rem; border-radius: 6px; }
.empty-box { color: #666; padding: 1rem; border: 1px dashed #bbb; border-radius: 6px; }
</style>