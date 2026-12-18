import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { labApi } from '@/services/api'
import type { Equipment, Loan, LoanRequestInput, NewEquipmentInput, UserRole } from '@/types'

export const useLabStore = defineStore('lab', () => {
  const equipment = ref<Equipment[]>([])
  const loans = ref<Loan[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const currentRole = ref<UserRole>('student')
  const currentUserId = ref(1)

  const pendingLoans = computed(() => loans.value.filter((l) => l.status === 'pending'))
  const myLoans = computed(() => loans.value.filter((l) => l.userId === currentUserId.value))

  function getEquipmentById(id: number): Equipment | undefined {
    return equipment.value.find((item) => item.id === id)
  }

  async function fetchAll(options?: { simulateError?: boolean }) {
    loading.value = true
    error.value = null
    try {
      const [eq, ln] = await Promise.all([
        labApi.getEquipment({ fail: options?.simulateError }),
        labApi.getLoans({ fail: options?.simulateError }),
      ])
      equipment.value = eq
      loans.value = ln
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unexpected error loading data.'
    } finally {
      loading.value = false
    }
  }

  async function submitLoanRequest(input: Omit<LoanRequestInput, 'userId'>) {
    error.value = null
    const created = await labApi.createLoanRequest({
      ...input,
      userId: currentUserId.value,
    })
    loans.value.push(created)
    return created
  }

  async function approveLoan(loanId: number) {
    const updated = await labApi.updateLoanStatus(loanId, 'active')
    replaceLoan(updated)
    syncEquipmentFromLoan(updated, 'checked_out')
  }

  async function rejectLoan(loanId: number, reason: string) {
    const updated = await labApi.updateLoanStatus(loanId, 'rejected', reason)
    replaceLoan(updated)
  }

  async function markLoanReturned(loanId: number) {
    const updated = await labApi.updateLoanStatus(loanId, 'returned')
    replaceLoan(updated)
    syncEquipmentFromLoan(updated, 'available')
  }

  async function addEquipment(input: NewEquipmentInput) {
    const created = await labApi.addEquipment(input)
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