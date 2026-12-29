<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useLabStore } from '@/stores/labStore'

const auth = useAuthStore()
const store = useLabStore()

const name = ref('')
const category = ref('')
const serialNumber = ref('')
const specs = ref('')
const rejectionReasons = ref<Record<number, string>>({})
const formError = ref<string | null>(null)
const actionError = ref<string | null>(null)
const loading = ref(false)
const busyLoanId = ref<number | null>(null)

const effectiveRole = computed(
  () => auth.user?.role ?? store.currentRole ?? '',
)

function equipmentName(id: number): string {
  return store.getEquipmentById(id)?.name ?? `Equipment #${id}`
}

async function refreshDashboard() {
  loading.value = true
  actionError.value = null
  try {
    await store.fetchAll()
    if (store.error) {
      actionError.value = store.error
    }
  } catch (err) {
    actionError.value = err instanceof Error ? err.message : 'Failed to load dashboard data.'
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void refreshDashboard()
})

async function onAddEquipment() {
  formError.value = null
  actionError.value = null
  if (!name.value.trim() || !category.value.trim() || !serialNumber.value.trim()) {
    formError.value = 'Name, category, and serial number are required.'
    return
  }

  try {
    await store.addEquipment({
      name: name.value.trim(),
      category: category.value.trim(),
      serialNumber: serialNumber.value.trim(),
      specs: specs.value.trim() || 'Standard lab unit',
    })
    name.value = ''
    category.value = ''
    serialNumber.value = ''
    specs.value = ''
    await refreshDashboard()
  } catch (err) {
    formError.value = err instanceof Error ? err.message : 'Failed to add equipment.'
  }
}

async function onApprove(loanId: number) {
  busyLoanId.value = loanId
  actionError.value = null
  try {
    await store.approveLoan(loanId)
    await refreshDashboard()
  } catch (err) {
    actionError.value = err instanceof Error ? err.message : 'Failed to approve loan.'
  } finally {
    busyLoanId.value = null
  }
}

async function onReject(loanId: number) {
  busyLoanId.value = loanId
  actionError.value = null
  const reason = (rejectionReasons.value[loanId] ?? '').trim() || 'Unavailable for requested dates'
  try {
    await store.rejectLoan(loanId, reason)
    await refreshDashboard()
  } catch (err) {
    actionError.value = err instanceof Error ? err.message : 'Failed to reject loan.'
  } finally {
    busyLoanId.value = null
  }
}

async function onReturn(loanId: number) {
  busyLoanId.value = loanId
  actionError.value = null
  try {
    await store.markLoanReturned(loanId)
    await refreshDashboard()
  } catch (err) {
    actionError.value = err instanceof Error ? err.message : 'Failed to record return.'
  } finally {
    busyLoanId.value = null
  }
}
</script>

<template>
  <section class="page">
    <div class="page-head">
      <h1>Lab Assistant Dashboard</h1>
      <button type="button" class="btn-secondary" :disabled="loading" @click="refreshDashboard">
        {{ loading ? 'Refreshing...' : 'Refresh' }}
      </button>
    </div>

    <p v-if="effectiveRole !== 'lab_assistant'" class="warn">
      Signed in role is <strong>{{ effectiveRole || 'none' }}</strong>. Sign in with
      <strong>assistant@gmail.com</strong> (<code>lab_assistant</code>) to manage loans.
    </p>

    <p v-if="actionError" class="error-text">{{ actionError }}</p>

    <div class="card">
      <h2>Loan Requests</h2>
      <p v-if="loading && store.loans.length === 0" class="empty-box">Loading loan requests...</p>
      <p v-else-if="store.loans.length === 0" class="empty-box">No loan records found.</p>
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
            <td class="mono">#{{ loan.id }}</td>
            <td>{{ equipmentName(loan.equipmentId) }}</td>
            <td class="mono">{{ loan.borrowDate }} → {{ loan.returnDate }}</td>
            <td><span class="badge">{{ loan.status }}</span></td>
            <td class="actions">
              <template v-if="loan.status === 'pending'">
                <button
                  type="button"
                  class="btn-approve"
                  :disabled="busyLoanId === loan.id"
                  @click="onApprove(loan.id)"
                >
                  Approve
                </button>
                <input
                  v-model="rejectionReasons[loan.id]"
                  type="text"
                  class="reason-input"
                  placeholder="Rejection reason"
                />
                <button
                  type="button"
                  class="btn-reject"
                  :disabled="busyLoanId === loan.id"
                  @click="onReject(loan.id)"
                >
                  Reject
                </button>
              </template>
              <button
                v-else-if="loan.status === 'active' || loan.status === 'overdue'"
                type="button"
                class="btn-secondary"
                :disabled="busyLoanId === loan.id"
                @click="onReturn(loan.id)"
              >
                Record Return
              </button>
              <span v-else>—</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="card">
      <h2>Add Equipment</h2>
      <p v-if="formError" class="error-text">{{ formError }}</p>
      <form class="add-form" @submit.prevent="onAddEquipment">
        <input v-model="name" type="text" placeholder="Equipment name" required />
        <input v-model="category" type="text" placeholder="Category" required />
        <input v-model="serialNumber" type="text" placeholder="Serial number" required />
        <input v-model="specs" type="text" placeholder="Specs" />
        <button type="submit" class="btn-primary">Add Item</button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.page {
  max-width: 1080px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.page-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
}

h1,
h2 {
  margin: 0;
  color: #0f172a;
}

h2 {
  font-size: 1.1rem;
  margin-bottom: 0.85rem;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.25rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #e2e8f0;
  padding: 0.65rem 0.75rem;
  text-align: left;
  font-size: 0.9rem;
}

th {
  background: #f8fafc;
  color: #334155;
  font-weight: 600;
}

.mono {
  font-variant-numeric: tabular-nums;
}

.badge {
  display: inline-block;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: #eff6ff;
  color: #1d4ed8;
  font-size: 0.8rem;
  font-weight: 600;
}

.actions {
  display: flex;
  gap: 0.4rem;
  flex-wrap: wrap;
  align-items: center;
}

.reason-input,
.add-form input {
  padding: 0.5rem 0.65rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.875rem;
  background: #ffffff;
  color: #0f172a;
}

.add-form {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary,
.btn-approve,
.btn-reject {
  padding: 0.5rem 0.8rem;
  border-radius: 8px;
  border: 1px solid transparent;
  font-size: 0.875rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary {
  background: #2563eb;
  color: #ffffff;
}

.btn-secondary {
  background: #f1f5f9;
  color: #0f172a;
  border-color: #cbd5e1;
}

.btn-approve {
  background: #15803d;
  color: #ffffff;
}

.btn-reject {
  background: #dc2626;
  color: #ffffff;
}

.warn {
  margin: 0;
  background: #fffbeb;
  border: 1px solid #fcd34d;
  color: #92400e;
  padding: 0.7rem 0.9rem;
  border-radius: 8px;
}

.error-text {
  margin: 0;
  color: #dc2626;
  font-size: 0.9rem;
}

.empty-box {
  margin: 0;
  color: #64748b;
  padding: 1rem;
  border: 1px dashed #cbd5e1;
  border-radius: 8px;
}
</style>