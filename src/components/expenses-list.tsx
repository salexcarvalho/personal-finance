import { useMemo, useState } from 'react'
import { format } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { PencilSimple, Trash, Receipt } from '@phosphor-icons/react'
import { toast } from 'sonner'
import type { Expense } from '@/lib/types'

interface ExpensesListProps {
  expenses: Expense[]
  onEdit: (expense: Expense) => void
  onDelete: (id: string) => void
}

const CATEGORY_COLORS: Record<string, string> = {
  Groceries: 'bg-green-500',
  Transportation: 'bg-blue-500',
  Entertainment: 'bg-purple-500',
  Utilities: 'bg-orange-500',
  Healthcare: 'bg-red-500',
  Shopping: 'bg-pink-500',
  Dining: 'bg-yellow-500',
  Other: 'bg-gray-500',
}

export function ExpensesList({ expenses, onEdit, onDelete }: ExpensesListProps) {
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const sortedExpenses = useMemo(
    () => [...expenses].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [expenses]
  )

  const handleDelete = () => {
    if (deleteId) {
      onDelete(deleteId)
      toast.success('Expense deleted')
      setDeleteId(null)
    }
  }

  if (expenses.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Receipt size={64} className="mb-4 text-muted-foreground" weight="duotone" />
          <h3 className="mb-2 text-xl font-semibold">No expenses yet</h3>
          <p className="text-center text-muted-foreground">
            Your expense list will appear here once you add transactions.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>All Expenses</CardTitle>
          <CardDescription>
            {expenses.length} total expense{expenses.length !== 1 ? 's' : ''}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {sortedExpenses.map((expense, index) => (
              <div key={expense.id}>
                <div
                  className="expense-slide-in group flex items-center justify-between rounded-lg border-l-4 bg-card p-4 transition-shadow hover:shadow-md"
                  style={{
                    borderLeftColor: `var(--color-${CATEGORY_COLORS[expense.category]?.replace('bg-', '')} || var(--color-muted))`,
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary">{expense.category}</Badge>
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(expense.date), 'MMM d, yyyy')}
                      </span>
                    </div>
                    {expense.description && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {expense.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-xl font-semibold tabular-nums">
                      ${expense.amount.toFixed(2)}
                    </span>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEdit(expense)}
                      >
                        <PencilSimple size={18} />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setDeleteId(expense.id)}
                        className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash size={18} />
                      </Button>
                    </div>
                  </div>
                </div>
                {index < sortedExpenses.length - 1 && <Separator className="my-2" />}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!deleteId} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
