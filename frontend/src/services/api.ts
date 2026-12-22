import mockData from '@/data/mockData.json'
import type { Equipment, Loan, LoanRequestInput, NewEquipmentInput } from '@/types'

interface MockDatabase {
  equipment: Equipment[]
  loans: Loan[]
}

const seed = mockData as MockDatabase
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const equipmentDb: Equipment[] = structuredClone(seed.equipment)
const loansDb: Loan[] = structuredClone(seed.loans)
let nextLoanId = 200
let nextEquipmentId = 10

export const labApi = {
  async getEquipment(options?: { fail?: boolean }): Promise<Equipment[]> {
    await wait(350)
    if (options?.fail) {
      throw new Error('Mock API error: failed to load lab equipment.')
    }
    return structuredClone(equipmentDb)
  },

  async getLoans(options?: { fail?: boolean }): Promise<Loan[]> {
    await wait(250)
    if (options?.fail) {
      throw new Error('Mock API error: failed to load loan records.')
    }
    return structuredClone(loansDb)
  },

  async createLoanRequest(input: LoanRequestInput): Promise<Loan> {
    await wait(250)
    const created: Loan = {
      id: nextLoanId++,
      userId: input.userId,
      equipmentId: input.equipmentId,
      borrowDate: input.borrowDate,
      returnDate: input.returnDate,
      status: 'pending',
    }
    loansDb.push(created)
    return structuredClone(created)
  },

  async updateLoanStatus(
    loanId: number,
    status: Loan['status'],
    rejectionReason?: string,
  ): Promise<Loan> {
    await wait(200)
    const loan = loansDb.find((l) => l.id === loanId)
    if (!loan) {
      throw new Error(`Loan #${loanId} not found.`)
    }
    loan.status = status
    if (rejectionReason) {
      loan.rejectionReason = rejectionReason
    }

    const eq = equipmentDb.find((e) => e.id === loan.equipmentId)
    if (eq) {
      if (status === 'active' || status === 'overdue') {
        eq.status = 'checked_out'
      } else if (status === 'returned') {
        eq.status = 'available'
      }
    }
    return structuredClone(loan)
  },

  async addEquipment(input: NewEquipmentInput): Promise<Equipment> {
    await wait(250)
    const created: Equipment = {
      id: nextEquipmentId++,
      name: input.name.trim(),
      category: input.category.trim(),
      serialNumber: input.serialNumber.trim(),
      specs: input.specs.trim(),
      status: 'available',
    }
    equipmentDb.push(created)
    return structuredClone(created)
  },
}