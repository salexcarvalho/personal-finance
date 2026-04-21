export interface Expense {
  id: string
  amount: number
  category: string
  description: string
  date: string
  merchant?: string
  source?: 'manual' | 'csv' | 'ocr'
  confidence?: number
  userId?: string
}

export interface Budget {
  category: string
  limit: number
}

export interface User {
  id: string
  email: string
  name: string
  avatarUrl?: string
  createdAt: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}

export interface CSVRow {
  date: string
  description: string
  amount: number
  category?: string
  merchant?: string
}

export interface OCRResult {
  amount: number | null
  date: string | null
  merchant: string | null
  confidence: number
  rawText: string
}

export interface AIInsight {
  id: string
  type: 'warning' | 'suggestion' | 'achievement'
  title: string
  description: string
  category?: string
  actionable: boolean
  priority: 'high' | 'medium' | 'low'
}

export const CATEGORIES = [
  'Groceries',
  'Transportation',
  'Entertainment',
  'Utilities',
  'Healthcare',
  'Shopping',
  'Dining',
  'Other',
] as const

export type Category = (typeof CATEGORIES)[number]
