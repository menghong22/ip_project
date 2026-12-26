import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { apiFetch } from '@/api/http'
import { useAuthStore } from '@/stores/auth'
import type { Equipment, Loan, LoanRequestInput, NewEquipmentInput } from '@/types'

export const useLabStore = defineStore('lab', () => {
  const auth = useAuthStore()

  const equipment = ref<Equipment[]>([])
  const loans = ref<Loan[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const currentRole = computed(() => auth.user?.role ?? 'student')
  const currentUserId = computed(() => auth.user?.id ?? null)

  const pendingLoans = computed(() => loans.value.filter((l) => l.status === 'pending'))
  const myLoans = computed(() =>
    currentUserId.value === null
      ? []
      : loans.value.filter((l) => l.userId === currentUserId.value),
  )

  function getEquipmentById(id: number): Equipment | undefined {
    return equipment.value.find((item) => item.id === id)
  }

  async function fetchAll() {
    loading.value = true
    error.value = null
    try {
      const eq = await apiFetch<Equipment[]>('/equipment')
      equipment.value = eq

      if (auth.isAuthenticated) {
        const ln = await apiFetch<Loan[]>('/loans')
        loans.value = ln
      } else {
        loans.value = []
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unexpected error loading data.'
    } finally {
      loading.value = false
    }
  }

  async function submitLoanRequest(input: Omit<LoanRequestInput, 'userId'>) {
    error.value = null
    const created = await apiFetch<Loan>('/loans', {
      method: 'POST',
      body: JSON.stringify({
        ...input,
        userId: auth.user?.id,
      }),
    })
    loans.value.push(created)
    return created
  }

  async function approveLoan(loanId: number) {
    const updated = await apiFetch<Loan>(`/loans/${loanId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'active' }),
    })
    replaceLoan(updated)
    syncEquipmentFromLoan(updated, 'checked_out')
  }

  async function rejectLoan(loanId: number, reason: string) {
    const updated = await apiFetch<Loan>(`/loans/${loanId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'rejected', rejectionReason: reason }),
    })
    replaceLoan(updated)
  }

  async function markLoanReturned(loanId: number) {
    const updated = await apiFetch<Loan>(`/loans/${loanId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'returned' }),
    })
    replaceLoan(updated)
    syncEquipmentFromLoan(updated, 'available')
  }

  async function addEquipment(input: NewEquipmentInput) {
    const created = await apiFetch<Equipment>('/equipment', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    equipment.value.push(created)
  }

  function replaceLoan(updated: Loan) {
    const idx = loans.value.findIndex((l) => l.id === updated.id)
    if (idx !== -1) {
      loans.value[idx] = updated
    }
  }

  function syncEquipmentFromLoan(loan: Loan, status: Equipment['status']) {
    const item = equipment.value.find((e) => e.id === loan.equipmentId)
    if (item) {
      item.status = status
    }
  }

  return {
    equipment,
    loans,
    loading,
    error,
    currentRole,
    currentUserId,
    pendingLoans,
    myLoans,
    getEquipmentById,
    fetchAll,
    submitLoanRequest,
    approveLoan,
    rejectLoan,
    markLoanReturned,
    addEquipment,
  }
})