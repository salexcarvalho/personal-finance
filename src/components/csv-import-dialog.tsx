import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ScrollArea } from '@/components/ui/scroll-area'
import { FileArrowUp, Check, Warning } from '@phosphor-icons/react'
import { parseCSV, validateCSVFile } from '@/lib/csv-parser'
import type { CSVRow } from '@/lib/types'
import { toast } from 'sonner'

interface CSVImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (rows: CSVRow[]) => void
}

export function CSVImportDialog({ open, onOpenChange, onImport }: CSVImportDialogProps) {
  const [file, setFile] = useState<File | null>(null)
  const [parsedData, setParsedData] = useState<CSVRow[] | null>(null)
  const [errors, setErrors] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (!selectedFile) return

    const validation = validateCSVFile(selectedFile)
    if (!validation.isValid) {
      setErrors(validation.errors)
      return
    }

    setFile(selectedFile)
    setErrors([])
    setParsedData(null)
    setIsLoading(true)

    try {
      const result = await parseCSV(selectedFile)
      
      if (!result.success || result.data.length === 0) {
        setErrors(result.errors.length > 0 ? result.errors : ['No valid data found in CSV'])
        setParsedData(null)
      } else {
        setParsedData(result.data)
        if (result.errors.length > 0) {
          setErrors(result.errors)
        }
        toast.success(`Parsed ${result.data.length} expenses`)
      }
    } catch (error) {
      setErrors([error instanceof Error ? error.message : 'Failed to parse CSV'])
      setParsedData(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleImport = () => {
    if (parsedData && parsedData.length > 0) {
      onImport(parsedData)
      handleClose()
      toast.success(`Imported ${parsedData.length} expenses`)
    }
  }

  const handleClose = () => {
    setFile(null)
    setParsedData(null)
    setErrors([])
    setIsLoading(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Import from CSV</DialogTitle>
          <DialogDescription>
            Upload a CSV file with your expenses. Required columns: date, description, amount
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="csv-file">Select CSV File</Label>
            <div className="flex items-center gap-4">
              <input
                id="csv-file"
                type="file"
                accept=".csv"
                onChange={handleFileChange}
                className="hidden"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => document.getElementById('csv-file')?.click()}
                className="w-full gap-2"
              >
                <FileArrowUp size={20} />
                {file ? file.name : 'Choose File'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              CSV format: date (YYYY-MM-DD or DD/MM/YYYY), description, amount, [category], [merchant]
            </p>
          </div>

          {isLoading && (
            <Alert>
              <AlertDescription>Parsing CSV file...</AlertDescription>
            </Alert>
          )}

          {errors.length > 0 && (
            <Alert variant="destructive">
              <Warning size={16} />
              <AlertDescription>
                <div className="font-medium">Found {errors.length} issue(s):</div>
                <ScrollArea className="mt-2 max-h-32">
                  <ul className="list-inside list-disc space-y-1 text-sm">
                    {errors.slice(0, 10).map((error, i) => (
                      <li key={i}>{error}</li>
                    ))}
                    {errors.length > 10 && (
                      <li className="font-medium">...and {errors.length - 10} more</li>
                    )}
                  </ul>
                </ScrollArea>
              </AlertDescription>
            </Alert>
          )}

          {parsedData && parsedData.length > 0 && (
            <div className="space-y-2">
              <Alert>
                <Check size={16} />
                <AlertDescription>
                  Successfully parsed {parsedData.length} expense{parsedData.length !== 1 ? 's' : ''}
                </AlertDescription>
              </Alert>

              <div className="rounded-lg border">
                <ScrollArea className="h-[300px]">
                  <table className="w-full">
                    <thead className="sticky top-0 bg-muted">
                      <tr className="border-b text-left text-sm">
                        <th className="p-2 font-medium">Date</th>
                        <th className="p-2 font-medium">Description</th>
                        <th className="p-2 font-medium">Amount</th>
                        <th className="p-2 font-medium">Category</th>
                      </tr>
                    </thead>
                    <tbody>
                      {parsedData.slice(0, 50).map((row, i) => (
                        <tr key={i} className="border-b text-sm last:border-0">
                          <td className="p-2">{row.date}</td>
                          <td className="p-2">{row.description}</td>
                          <td className="p-2 font-semibold tabular-nums">${row.amount.toFixed(2)}</td>
                          <td className="p-2">{row.category || 'Other'}</td>
                        </tr>
                      ))}
                      {parsedData.length > 50 && (
                        <tr>
                          <td colSpan={4} className="p-2 text-center text-xs text-muted-foreground">
                            ...and {parsedData.length - 50} more rows
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </ScrollArea>
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              onClick={handleImport}
              disabled={!parsedData || parsedData.length === 0}
              className="gap-2"
            >
              <FileArrowUp size={20} />
              Import {parsedData ? `${parsedData.length} Expenses` : ''}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
