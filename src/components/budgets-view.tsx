import { useState, useMemo } from 'react'
import { startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Wallet } from '@phosphor-icons/react'
import { toast } from 'sonner'
import { CATEGORIES, type Expense, type Budget } from '@/lib/types'
import { cn } from '@/lib/utils'

interface BudgetsViewProps {
  expenses: Expense[]
  budgets: Budget[]
  onUpdateBudget: (category: string, limit: number) => void
}

export function BudgetsView({ expenses, budgets, onUpdateBudget }: BudgetsViewProps) {
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [tempLimit, setTempLimit] = useState('')

  const currentMonthExpenses = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)
    
    return expenses.filter((expense) =>
      isWithinInterval(new Date(expense.date), { start: monthStart, end: monthEnd })
    )
  }, [expenses])

  const categorySpending = useMemo(() => {
    const spending: Record<string, number> = {}
    currentMonthExpenses.forEach((expense) => {
      spending[expense.category] = (spending[expense.category] || 0) + expense.amount
    })
    return spending
  }, [currentMonthExpenses])

  const handleStartEdit = (category: string) => {
    const existing = budgets.find((b) => b.category === category)
    setEditingCategory(category)
    setTempLimit(existing ? existing.limit.toString() : '')
  }

  const handleSave = () => {
    if (!editingCategory) return

    const limit = parseFloat(tempLimit)
    if (!limit || limit <= 0) {
      toast.error('Please enter a valid budget amount')
      return
    }

    onUpdateBudget(editingCategory, limit)
    toast.success('Budget updated')
    setEditingCategory(null)
    setTempLimit('')
  }

  const handleCancel = () => {
    setEditingCategory(null)
    setTempLimit('')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Category Budgets</CardTitle>
          <CardDescription>
            Set monthly spending limits for each category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {CATEGORIES.map((category) => {
              const budget = budgets.find((b) => b.category === category)
              const spent = categorySpending[category] || 0
              const percentage = budget ? (spent / budget.limit) * 100 : 0
              const status =
                percentage >= 100 ? 'over' : percentage >= 80 ? 'warning' : 'good'
              const isEditing = editingCategory === category

              return (
                <Card key={category} className={cn(
                  "transition-all",
                  isEditing && "ring-2 ring-accent"
                )}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{category}</CardTitle>
                      {!isEditing && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStartEdit(category)}
                        >
                          {budget ? 'Edit' : 'Set Budget'}
                        </Button>
                      )}
                    </div>
                    {!isEditing && (
                      <CardDescription className="tabular-nums">
                        {budget
                          ? `$${spent.toFixed(2)} of $${budget.limit.toFixed(2)}`
                          : `$${spent.toFixed(2)} spent (no budget set)`}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    {isEditing ? (
                      <div className="space-y-3">
                        <div className="grid gap-2">
                          <Label htmlFor={`budget-${category}`}>Monthly Limit</Label>
                          <Input
                            id={`budget-${category}`}
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={tempLimit}
                            onChange={(e) => setTempLimit(e.target.value)}
                            autoFocus
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={handleSave}
                            className="flex-1 bg-accent hover:bg-accent/90"
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancel}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : budget ? (
                      <>
                        <Progress
                          value={Math.min(percentage, 100)}
                          className="h-3 mb-2"
                        />
                        <div className="flex items-center justify-between text-sm">
                          <span
                            className={cn(
                              "font-semibold",
                              status === 'over'
                                ? 'text-destructive'
                                : status === 'warning'
                                ? 'text-warning'
                                : 'text-success'
                            )}
                          >
                            {percentage.toFixed(0)}% used
                          </span>
                          <span className="text-muted-foreground">
                            ${(budget.limit - spent).toFixed(2)} remaining
                          </span>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center py-4 text-sm text-muted-foreground">
                        <Wallet size={20} className="mr-2" />
                        No budget set
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
