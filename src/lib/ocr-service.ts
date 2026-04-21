import type { OCRResult } from './types'

export async function extractReceiptData(imageFile: File): Promise<OCRResult> {
  const base64Image = await fileToBase64(imageFile)
  
  const prompt = window.spark.llmPrompt`You are an OCR system that extracts financial data from receipt images. 
Analyze this receipt image and extract:
- Total amount (number only, no currency symbols)
- Date (in YYYY-MM-DD format)
- Merchant/store name

Image data: ${base64Image}

Return a JSON object with these exact keys: amount (number or null), date (string in YYYY-MM-DD or null), merchant (string or null).
Be conservative - if you're not confident about a value, return null for that field.`

  try {
    const response = await window.spark.llm(prompt, 'gpt-4o', true)
    const result = JSON.parse(response)

    const amount = result.amount !== null && !isNaN(parseFloat(result.amount))
      ? parseFloat(result.amount)
      : null

    const date = result.date && isValidDate(result.date) ? result.date : null

    const merchant = result.merchant && typeof result.merchant === 'string'
      ? result.merchant.trim()
      : null

    const confidence = calculateConfidence(amount, date, merchant)

    return {
      amount,
      date,
      merchant,
      confidence,
      rawText: JSON.stringify(result),
    }
  } catch (error) {
    console.error('OCR extraction failed:', error)
    return {
      amount: null,
      date: null,
      merchant: null,
      confidence: 0,
      rawText: error instanceof Error ? error.message : 'Extraction failed',
    }
  }
}

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      resolve(result)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function isValidDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false
  
  const date = new Date(dateStr)
  const now = new Date()
  now.setHours(23, 59, 59, 999)
  
  return (
    date instanceof Date &&
    !isNaN(date.getTime()) &&
    date <= now &&
    date >= new Date('2000-01-01')
  )
}

function calculateConfidence(
  amount: number | null,
  date: string | null,
  merchant: string | null
): number {
  let score = 0
  
  if (amount !== null && amount > 0) score += 0.4
  if (date !== null) score += 0.3
  if (merchant !== null && merchant.length > 0) score += 0.3
  
  return Math.round(score * 100)
}
