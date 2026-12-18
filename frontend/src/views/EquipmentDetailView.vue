<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useLabStore } from '@/stores/labStore'

const route = useRoute()
const store = useLabStore()

const equipmentId = computed(() => Number(route.params.id))
const item = computed(() => store.getEquipmentById(equipmentId.value))
</script>

<template>
  <section>
    <RouterLink to="/">← Back to Catalog</RouterLink>

    <p v-if="store.loading">Loading details...</p>
    <div v-else-if="!item" class="empty-box">
      Equipment #{{ equipmentId }} was not found.
    </div>
    <article v-else class="detail">
      <h1>{{ item.name }}</h1>
      <p><strong>Category:</strong> {{ item.category }}</p>
      <p><strong>Serial Number:</strong> {{ item.serialNumber }}</p>
      <p><strong>Status:</strong> {{ item.status }}</p>
      <p><strong>Specifications:</strong> {{ item.specs }}</p>

      <RouterLink
        v-if="item.status === 'available'"
        :to="`/equipment/${item.id}/request`"
        class="btn"
      >
        Request Loan
      </RouterLink>
      <p v-else class="note">
        This item is currently {{ item.status }} and cannot be requested.
      </p>
    </article>
  </section>
</template>

<style scoped>
.detail { margin-top: 1rem; border: 1px solid #ccc; border-radius: 8px; padding: 1.25rem; }
.btn { display: inline-block; margin-top: 0.75rem; padding: 0.5rem 1rem; border: 1px solid #222; border-radius: 6px; text-decoration: none; }
.note { color: #666; margin-top: 0.75rem; }
.empty-box { margin-top: 1rem; padding: 1rem; border: 1px dashed #bbb; }
</style>