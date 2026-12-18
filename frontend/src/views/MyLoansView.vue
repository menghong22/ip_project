<script setup lang="ts">
import { useLabStore } from '@/stores/labStore'

const store = useLabStore()

function equipmentName(id: number): string {
  return store.getEquipmentById(id)?.name ?? `Equipment #${id}`
}
</script>

<template>
  <section>
    <h1>My Loans</h1>

    <p v-if="store.loading">Loading your loans...</p>
    <div v-else-if="store.error" class="error-box">
      <p>{{ store.error }}</p>
      <button type="button" @click="store.fetchAll()">Retry</button>
    </div>
    <p v-else-if="store.myLoans.length === 0" class="empty-box">
      You have no loan requests yet.
    </p>
    <table v-else class="table">
      <thead>
        <tr>
          <th>Equipment</th>
          <th>Borrow Date</th>
          <th>Return Date</th>
          <th>Status</th>
          <th>Note</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="loan in store.myLoans" :key="loan.id">
          <td>{{ equipmentName(loan.equipmentId) }}</td>
          <td>{{ loan.borrowDate }}</td>
          <td>{{ loan.returnDate }}</td>
          <td><strong>{{ loan.status }}</strong></td>
          <td>{{ loan.rejectionReason ?? '—' }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.table { width: 100%; border-collapse: collapse; margin-top: 0.75rem; }
th, td { border: 1px solid #ddd; padding: 0.6rem; text-align: left; }
.error-box { border: 1px solid #c0392b; background: #fdecea; padding: 1rem; border-radius: 6px; }
.empty-box { color: #666; padding: 1rem; border: 1px dashed #bbb; border-radius: 6px; }
</style>