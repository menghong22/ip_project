export type UserRole = 'student' | 'lab_assistant'
export type EquipmentStatus = 'available' | 'checked_out' | 'maintenance'
export type LoanStatus = 'pending' | 'active' | 'rejected' | 'returned' | 'overdue'

export interface Equipment {
  id: number
  name: string
  category: string
  serialNumber: string
  status: EquipmentStatus
  specs: string
}

export interface Loan {
  id: number
  userId: number
  equipmentId: number
  borrowDate: string
  returnDate: string
  status: LoanStatus
  rejectionReason?: string
}

export interface LoanRequestInput {
  userId: number
  equipmentId: number
  borrowDate: string
  returnDate: string
}

export interface NewEquipmentInput {
  name: string
  category: string
  serialNumber: string
  specs: string
}