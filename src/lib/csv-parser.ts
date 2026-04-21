import type { CSVRow } from './types'
import { CATEGORIES } from './types'

export interface CSVParseResult {
  success: boolean
  data: CSVRow[]
  errors: string[]
}

export interface CSVValidation {
  isValid: boolean
  errors: string[]
}

export async function parseCSV(file: File): Promise<CSVParseResult> {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const text = e.target?.result as string
        const result = processCSVText(text)
        resolve(result)
      } catch (error) {
        resolve({
          success: false,
          data: [],
          errors: [error instanceof Error ? error.message : 'Failed to parse CSV'],
        })
      }
    }

    reader.onerror = () => {
      resolve({
        success: false,
        data: [],
        errors: ['Failed to read file'],
      })
    }

    reader.readAsText(file)
  })
}

function processCSVText(text: string): CSVParseResult {
  const lines = text.trim().split('\n')
  
  if (lines.length === 0) {
    return {
      success: false,
      data: [],
      errors: ['CSV file is empty'],
    }
  }

  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase())
  const dateIndex = headers.findIndex((h) =>
    ['date', 'data', 'transaction date'].includes(h)
  )
  const descriptionIndex = headers.findIndex((h) =>
    ['description', 'descrição', 'memo', 'name'].includes(h)
  )
  const amountIndex = headers.findIndex((h) =>
    ['amount', 'valor', 'value', 'total'].includes(h)
  )
  const categoryIndex = headers.findIndex((h) =>
    ['category', 'categoria', 'type'].includes(h)
  )
  const merchantIndex = headers.findIndex((h) =>
    ['merchant', 'estabelecimento', 'store', 'vendor'].includes(h)
  )

  if (dateIndex === -1 || descriptionIndex === -1 || amountIndex === -1) {
    return {
      success: false,
      data: [],
      errors: [
        'CSV must contain at least: date, description, and amount columns',
      ],
    }
  }

  const rows: CSVRow[] = []
  const errors: string[] = []

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim()
    if (!line) continue

    const values = parseCSVLine(line)
    
    if (values.length < headers.length) {
      errors.push(`Row ${i + 1}: Invalid number of columns`)
      continue
    }

    try {
      const amount = parseAmount(values[amountIndex])
      const date = parseDate(values[dateIndex])
      const description = values[descriptionIndex].trim()

      if (!description) {
        errors.push(`Row ${i + 1}: Description is required`)
        continue
      }

      const row: CSVRow = {
        date,
        description,
        amount: Math.abs(amount),
        category:
          categoryIndex !== -1
            ? matchCategory(values[categoryIndex])
            : undefined,
        merchant:
          merchantIndex !== -1 ? values[merchantIndex].trim() : undefined,
      }

      rows.push(row)
    } catch (error) {
      errors.push(
        `Row ${i + 1}: ${error instanceof Error ? error.message : 'Parse error'}`
      )
    }
  }

  return {
    success: errors.length === 0,
    data: rows,
    errors,
  }
}

function parseCSVLine(line: string): string[] {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]

    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }

  values.push(current.trim())
  return values
}

function parseAmount(value: string): number {
  const cleaned = value.replace(/[^\d.,-]/g, '').replace(',', '.')
  const amount = parseFloat(cleaned)

  if (isNaN(amount)) {
    throw new Error('Invalid amount format')
  }

  return amount
}

function parseDate(value: string): string {
  const cleaned = value.trim()

  const formats = [
    /^\d{4}-\d{2}-\d{2}$/,
    /^\d{2}\/\d{2}\/\d{4}$/,
    /^\d{2}-\d{2}-\d{4}$/,
  ]

  for (const format of formats) {
    if (format.test(cleaned)) {
      if (cleaned.includes('/')) {
        const [day, month, year] = cleaned.split('/')
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
      } else if (cleaned.match(/^\d{2}-\d{2}-\d{4}$/)) {
        const [day, month, year] = cleaned.split('-')
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
      }
      return cleaned
    }
  }

  throw new Error('Invalid date format. Use YYYY-MM-DD, DD/MM/YYYY, or DD-MM-YYYY')
}

function matchCategory(value: string): string | undefined {
  const normalized = value.trim().toLowerCase()

  for (const category of CATEGORIES) {
    if (category.toLowerCase() === normalized) {
      return category
    }
  }

  const mappings: Record<string, string> = {
    food: 'Groceries',
    grocery: 'Groceries',
    supermarket: 'Groceries',
    transport: 'Transportation',
    gas: 'Transportation',
    fuel: 'Transportation',
    uber: 'Transportation',
    taxi: 'Transportation',
    fun: 'Entertainment',
    movie: 'Entertainment',
    game: 'Entertainment',
    restaurant: 'Dining',
    cafe: 'Dining',
    coffee: 'Dining',
    medical: 'Healthcare',
    doctor: 'Healthcare',
    pharmacy: 'Healthcare',
    clothes: 'Shopping',
    store: 'Shopping',
    amazon: 'Shopping',
    bill: 'Utilities',
    electricity: 'Utilities',
    water: 'Utilities',
    internet: 'Utilities',
  }

  for (const [key, category] of Object.entries(mappings)) {
    if (normalized.includes(key)) {
      return category
    }
  }

  return undefined
}

export function validateCSVFile(file: File): CSVValidation {
  const errors: string[] = []

  if (!file.name.endsWith('.csv')) {
    errors.push('File must be a CSV file (.csv extension)')
  }

  if (file.size === 0) {
    errors.push('File is empty')
  }

  if (file.size > 5 * 1024 * 1024) {
    errors.push('File size must be less than 5MB')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}
