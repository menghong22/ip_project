<script setup lang="ts">
import { ref } from 'vue'
import { useLabStore } from '@/stores/labStore'

const store = useLabStore()

const name = ref('')
const category = ref('')
const serialNumber = ref('')
const specs = ref('')
const rejectionReasons = ref<Record<number, string>>({})
const formError = ref<string | null>(null)

function equipmentName(id: number): string {
  return store.getEquipmentById(id)?.name ?? `Equipment #${id}`
}

async function onAddEquipment() {
  formError.value = null
  if (!name.value.trim() || !category.value.trim() || !serialNumber.value.trim()) {
    formError.value = 'Name, category, and serial number are required.'
    return
  }
  await store.addEquipment({
    name: name.value,
    category: category.value,
    serialNumber: serialNumber.value,
    specs: specs.value || 'Standard lab unit',
  })
  name.value = ''
  category.value = ''
  serialNumber.value = ''
  specs.value = ''
}

async function onReject(loanId: number) {
  const reason = (rejectionReasons.value[loanId] ?? '').trim() || 'Unavailable for requested dates'
  await store.rejectLoan(loanId, reason)
}
</script>

<template>
  <section>
    <h1>Lab Assistant Dashboard</h1>
    <p v-if="store.currentRole !== 'lab_assistant'" class="warn">
      Tip: Switch the top-right role selector to <strong>Lab Assistant</strong> to simulate staff mode.
    </p>

    <h2>Loan Requests</h2>
    <p v-if="store.loans.length === 0" class="empty-box">No loan records found.</p>
    <table v-else class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Equipment</th>
          <th>Dates</th>
          <th>Status</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="loan in store.loans" :key="loan.id">
          <td>#{{ loan.id }}</td>
          <td>{{ equipmentName(loan.equipmentId) }}</td>
          <td>{{ loan.borrowDate }} → {{ loan.returnDate }}</td>
          <td><strong>{{ loan.status }}</strong></td>
          <td class="actions">
            <template v-if="loan.status === 'pending'">
              <button type="button" @click="store.approveLoan(loan.id)">Approve</button>
              <input
                v-model="rejectionReasons[loan.id]"
                type="text"
                placeholder="Rejection reason"
              />
              <button type="button" @click="onReject(loan.id)">Reject</button>
            </template>
            <button
              v-else-if="loan.status === 'active' || loan.status === 'overdue'"
              type="button"
              @click="store.markLoanReturned(loan.id)"
            >
              Record Return
            </button>
            <span v-else>—</span>
          </td>
        </tr>
      </tbody>
    </table>

    <h2>Add Equipment</h2>
    <p v-if="formError" class="error-text">{{ formError }}</p>
    <form class="add-form" @submit.prevent="onAddEquipment">
      <input v-model="name" type="text" placeholder="Equipment name" required />
      <input v-model="category" type="text" placeholder="Category" required />
      <input v-model="serialNumber" type="text" placeholder="Serial number" required />
      <input v-model="specs" type="text" placeholder="Specs" />
      <button type="submit">Add Item</button>
    </form>
  </section>
</template>

<style scoped>
.table { width: 100%; border-collapse: collapse; margin-bottom: 1.5rem; }
th, td { border: 1px solid #ddd; padding: 0.6rem; text-align: left; }
.actions { display: flex; gap: 0.4rem; flex-wrap: wrap; align-items: center; }
.add-form { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.warn { background: #fff8e1; border: 1px solid #f0c36d; padding: 0.6rem 0.9rem; border-radius: 6px; }
.error-text { color: #c0392b; }
.empty-box { color: #666; padding: 1rem; border: 1px dashed #bbb; border-radius: 6px; }
</style>