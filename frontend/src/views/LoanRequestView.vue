<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useLabStore } from '@/stores/labStore'

const route = useRoute()
const router = useRouter()
const store = useLabStore()

const equipmentId = computed(() => Number(route.params.id))
const item = computed(() => store.getEquipmentById(equipmentId.value))

const now = new Date()
const todayIso = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  .toISOString()
  .slice(0, 10)

const borrowDate = ref(todayIso)
const returnDate = ref('')
const errors = ref<string[]>([])
const loadingEquipment = ref(false)
const submitting = ref(false)

onMounted(async () => {
  if (item.value) return
  loadingEquipment.value = true
  try {
    await store.fetchAll()
  } finally {
    loadingEquipment.value = false
  }
})

async function onSubmit() {
  errors.value = []

  if (!item.value) {
    errors.value.push('Equipment item does not exist.')
  } else if (item.value.status !== 'available') {
    errors.value.push(`Equipment is currently "${item.value.status}" and unavailable.`)
  }

  if (!borrowDate.value) {
    errors.value.push('Borrow date is required.')
  } else if (borrowDate.value < todayIso) {
    errors.value.push('Borrow date cannot be in the past.')
  }

  if (!returnDate.value) {
    errors.value.push('Return date is required.')
  } else if (borrowDate.value && returnDate.value <= borrowDate.value) {
    errors.value.push('Return date must be after the borrow date.')
  }

  if (errors.value.length > 0 || !item.value) return

  submitting.value = true
  try {
    await store.submitLoanRequest({
      equipmentId: item.value.id,
      borrowDate: borrowDate.value,
      returnDate: returnDate.value,
    })
    await router.push('/my-loans')
  } catch (err) {
    errors.value.push(err instanceof Error ? err.message : 'Failed to submit request.')
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <section class="page">
    <RouterLink class="back-link" :to="`/equipment/${equipmentId}`">← Back to Equipment</RouterLink>

    <div class="card">
      <h1>Request Loan</h1>

      <p v-if="loadingEquipment" class="muted">Loading equipment details...</p>
      <p v-else-if="item" class="subtitle">
        Requesting: <strong>{{ item.name }}</strong>
        <span class="meta">({{ item.serialNumber }} · {{ item.status }})</span>
      </p>
      <p v-else class="error-text">Equipment #{{ equipmentId }} was not found.</p>

      <div v-if="errors.length > 0" class="error-box" role="alert">
        <ul>
          <li v-for="msg in errors" :key="msg">{{ msg }}</li>
        </ul>
      </div>

      <form v-if="item" class="form" @submit.prevent="onSubmit" novalidate>
        <label>
          Borrow Date
          <input v-model="borrowDate" type="date" :min="todayIso" required />
        </label>

        <label>
          Return Date
          <input v-model="returnDate" type="date" :min="borrowDate || todayIso" required />
        </label>

        <button type="submit" class="btn-primary" :disabled="submitting || item.status !== 'available'">
          {{ submitting ? 'Submitting...' : 'Submit Loan Request' }}
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.page {
  max-width: 560px;
  margin: 0 auto;
  padding: 1.5rem 1rem;
}

.back-link {
  display: inline-block;
  margin-bottom: 0.85rem;
  color: #2563eb;
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
}

.card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

h1 {
  margin: 0 0 0.4rem;
  font-size: 1.35rem;
  color: #0f172a;
}

.subtitle,
.muted {
  margin: 0 0 1rem;
  color: #475569;
  font-size: 0.925rem;
}

.meta {
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.error-text {
  color: #dc2626;
  font-size: 0.925rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-top: 0.75rem;
}

label {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  font-size: 0.875rem;
  font-weight: 600;
  color: #334155;
}

input[type='date'] {
  padding: 0.65rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 0.925rem;
  color: #0f172a;
  background: #ffffff;
}

.btn-primary {
  padding: 0.7rem 1rem;
  border: none;
  border-radius: 8px;
  background: #2563eb;
  color: #ffffff;
  font-weight: 600;
  cursor: pointer;
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-box {
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #b91c1c;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin: 0.75rem 0;
}

.error-box ul {
  margin: 0;
  padding-left: 1.1rem;
}
</style>