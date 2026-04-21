import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Camera, Check, Warning, Sparkle } from '@phosphor-icons/react'
import { extractReceiptData } from '@/lib/ocr-service'
import { CATEGORIES } from '@/lib/types'
import { toast } from 'sonner'

interface OCRScanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: {
    amount: number
    date: string
    description: string
    category: string
  }) => void
}

export function OCRScanDialog({ open, onOpenChange, onSave }: OCRScanDialogProps) {
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [extractedData, setExtractedData] = useState<{
    amount: string
    date: string
    merchant: string
    confidence: number
  } | null>(null)
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      setError('Please select an image file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be less than 10MB')
      return
    }

    setImage(file)
    setError('')
    setExtractedData(null)

    const reader = new FileReader()
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleScan = async () => {
    if (!image) return

    setIsScanning(true)
    setError('')

    try {
      const result = await extractReceiptData(image)

      if (result.confidence === 0 || !result.amount) {
        setError('Could not extract data from image. Please enter manually.')
        setExtractedData({
          amount: '',
          date: new Date().toISOString().split('T')[0],
          merchant: '',
          confidence: 0,
        })
      } else {
        setExtractedData({
          amount: result.amount ? result.amount.toString() : '',
          date: result.date || new Date().toISOString().split('T')[0],
          merchant: result.merchant || '',
          confidence: result.confidence,
        })
        toast.success('Receipt scanned successfully!')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to scan receipt')
      setExtractedData({
        amount: '',
        date: new Date().toISOString().split('T')[0],
        merchant: '',
        confidence: 0,
      })
    } finally {
      setIsScanning(false)
    }
  }

  const handleSave = () => {
    if (!extractedData) return

    const amount = parseFloat(extractedData.amount)
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount')
      return
    }

    if (!extractedData.date) {
      setError('Please enter a valid date')
      return
    }

    if (!category) {
      setError('Please select a category')
      return
    }

    onSave({
      amount,
      date: extractedData.date,
      description: extractedData.merchant || 'Scanned receipt',
      category,
    })

    handleClose()
    toast.success('Expense added from receipt!')
  }

  const handleClose = () => {
    setImage(null)
    setImagePreview(null)
    setExtractedData(null)
    setCategory('')
    setError('')
    setIsScanning(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkle size={20} weight="fill" className="text-accent" />
            Scan Receipt with AI
          </DialogTitle>
          <DialogDescription>
            Upload a receipt or invoice image and let AI extract the data
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {!image && (
            <div className="space-y-2">
              <Label htmlFor="receipt-image">Receipt Image</Label>
              <div className="flex items-center gap-4">
                <input
                  id="receipt-image"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('receipt-image')?.click()}
                  className="w-full gap-2"
                >
                  <Camera size={20} />
                  Choose Receipt Image
                </Button>
              </div>
            </div>
          )}

          {imagePreview && (
            <div className="space-y-2">
              <Label>Receipt Preview</Label>
              <div className="rounded-lg border overflow-hidden">
                <img
                  src={imagePreview}
                  alt="Receipt"
                  className="w-full max-h-64 object-contain bg-muted"
                />
              </div>
              {!extractedData && (
                <Button
                  onClick={handleScan}
                  disabled={isScanning}
                  className="w-full gap-2"
                >
                  <Sparkle size={20} weight="fill" />
                  {isScanning ? 'Scanning with AI...' : 'Scan Receipt'}
                </Button>
              )}
            </div>
          )}

          {error && (
            <Alert variant="destructive">
              <Warning size={16} />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {extractedData && (
            <div className="space-y-4">
              <Alert>
                <Check size={16} />
                <AlertDescription className="flex items-center justify-between">
                  <span>Data extracted from receipt</span>
                  <Badge variant={extractedData.confidence > 70 ? 'default' : 'secondary'}>
                    {extractedData.confidence}% confidence
                  </Badge>
                </AlertDescription>
              </Alert>

              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ocr-amount">Amount *</Label>
                  <Input
                    id="ocr-amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={extractedData.amount}
                    onChange={(e) =>
                      setExtractedData({ ...extractedData, amount: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ocr-date">Date *</Label>
                  <Input
                    id="ocr-date"
                    type="date"
                    value={extractedData.date}
                    onChange={(e) =>
                      setExtractedData({ ...extractedData, date: e.target.value })
                    }
                    max={new Date().toISOString().split('T')[0]}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ocr-merchant">Merchant</Label>
                  <Input
                    id="ocr-merchant"
                    type="text"
                    value={extractedData.merchant}
                    onChange={(e) =>
                      setExtractedData({ ...extractedData, merchant: e.target.value })
                    }
                    placeholder="Store or merchant name"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ocr-category">Category *</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger id="ocr-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            {extractedData && (
              <Button onClick={handleSave} className="gap-2">
                <Check size={20} />
                Save Expense
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
