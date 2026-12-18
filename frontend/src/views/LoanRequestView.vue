<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useLabStore } from '@/stores/labStore'

const route = useRoute()
const router = useRouter()
const store = useLabStore()

const equipmentId = computed(() => Number(route.params.id))
const item = computed(() => store.getEquipmentById(equipmentId.value))

const todayIso = new Date().toISOString().slice(0, 10)
const borrowDate = ref(todayIso)
const returnDate = ref('')
const errors = ref<string[]>([])
const submitting = ref(false)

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
  <section>
    <RouterLink :to="`/equipment/${equipmentId}`">← Back to Equipment</RouterLink>
    <h1>Request Loan</h1>

    <p v-if="item">Requesting: <strong>{{ item.name }}</strong> ({{ item.serialNumber }})</p>

    <div v-if="errors.length > 0" class="error-box" role="alert">
      <ul>
        <li v-for="msg in errors" :key="msg">{{ msg }}</li>
      </ul>
    </div>

    <form class="form" @submit.prevent="onSubmit" novalidate>
      <label>
        Borrow Date
        <input v-model="borrowDate" type="date" :min="todayIso" required />
      </label>

      <label>
        Return Date
        <input v-model="returnDate" type="date" :min="borrowDate || todayIso" required />
      </label>

      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Submitting...' : 'Submit Loan Request' }}
      </button>
    </form>
  </section>
</template>

<style scoped>
.form { display: flex; flex-direction: column; gap: 1rem; max-width: 420px; margin-top: 1rem; }
label { display: flex; flex-direction: column; gap: 0.35rem; }
.error-box { border: 1px solid #c0392b; background: #fdecea; padding: 0.75rem 1rem; border-radius: 6px; margin-top: 0.75rem; }
</style>