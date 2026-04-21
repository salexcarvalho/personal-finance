import { useMemo } from 'react'
import { startOfMonth, endOfMonth, isWithinInterval } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { Plus, Wallet, TrendUp, Warning } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import type { Expense, Budget } from '@/lib/types'

interface DashboardProps {
  expenses: Expense[]
  budgets: Budget[]
  onAddExpense: () => void
}

export function Dashboard({ expenses, budgets, onAddExpense }: DashboardProps) {
  const currentMonthExpenses = useMemo(() => {
    const now = new Date()
    const monthStart = startOfMonth(now)
    const monthEnd = endOfMonth(now)
    
    return expenses.filter((expense) =>
      isWithinInterval(new Date(expense.date), { start: monthStart, end: monthEnd })
    )
  }, [expenses])

  const totalSpent = useMemo(
    () => currentMonthExpenses.reduce((sum, expense) => sum + expense.amount, 0),
    [currentMonthExpenses]
  )

  const categorySpending = useMemo(() => {
    const spending: Record<string, number> = {}
    currentMonthExpenses.forEach((expense) => {
      spending[expense.category] = (spending[expense.category] || 0) + expense.amount
    })
    return spending
  }, [currentMonthExpenses])

  const budgetStatus = useMemo(() => {
    return budgets.map((budget) => {
      const spent = categorySpending[budget.category] || 0
      const percentage = (spent / budget.limit) * 100
      const status =
        percentage >= 100 ? 'over' : percentage >= 80 ? 'warning' : 'good'
      return { ...budget, spent, percentage, status }
    })
  }, [budgets, categorySpending])

  const overBudgetCategories = budgetStatus.filter((b) => b.status === 'over')

  if (expenses.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <Wallet size={64} className="mb-4 text-muted-foreground" weight="duotone" />
          <h3 className="mb-2 text-xl font-semibold">No expenses yet</h3>
          <p className="mb-6 text-center text-muted-foreground">
            Start tracking your spending by adding your first expense.
          </p>
          <Button onClick={onAddExpense} size="lg" className="bg-accent hover:bg-accent/90">
            <Plus size={20} weight="bold" className="mr-2" />
            Add Your First Expense
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {overBudgetCategories.length > 0 && (
        <Alert className="border-destructive/50 bg-destructive/10">
          <Warning size={20} className="text-destructive" weight="fill" />
          <AlertDescription className="ml-2">
            <span className="font-semibold">Budget Alert:</span> You've exceeded your budget in{' '}
            {overBudgetCategories.map((b) => b.category).join(', ')}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="bg-gradient-to-br from-primary to-primary/80 text-primary-foreground">
          <CardHeader className="pb-3">
            <CardDescription className="text-primary-foreground/80">
              Total Spent This Month
            </CardDescription>
            <CardTitle className="text-4xl font-bold tabular-nums">
              ${totalSpent.toFixed(2)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-primary-foreground/80">
              <TrendUp size={16} className="mr-1" weight="bold" />
              {currentMonthExpenses.length} transactions
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Budgets Set</CardDescription>
            <CardTitle className="text-4xl font-bold tabular-nums">
              {budgets.length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              {budgetStatus.filter((b) => b.status === 'good').length} on track
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardDescription>Categories Tracked</CardDescription>
            <CardTitle className="text-4xl font-bold tabular-nums">
              {Object.keys(categorySpending).length}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-sm text-muted-foreground">
              Across {currentMonthExpenses.length} expenses
            </div>
          </CardContent>
        </Card>
      </div>

      <div>
        <h2 className="mb-4 text-2xl font-semibold">Budget Overview</h2>
        {budgetStatus.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No budgets set yet. Go to the Budgets tab to create your first budget.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {budgetStatus.map((budget) => (
              <Card key={budget.category} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{budget.category}</CardTitle>
                    <span
                      className={`text-sm font-semibold ${
                        budget.status === 'over'
                          ? 'text-destructive'
                          : budget.status === 'warning'
                          ? 'text-warning'
                          : 'text-success'
                      }`}
                    >
                      {budget.percentage.toFixed(0)}%
                    </span>
                  </div>
                  <CardDescription className="tabular-nums">
                    ${budget.spent.toFixed(2)} of ${budget.limit.toFixed(2)}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress
                    value={Math.min(budget.percentage, 100)}
                    className={cn(
                      "h-3",
                      "[&>div]:transition-colors",
                      budget.status === 'over'
                        ? '[&>div]:bg-destructive'
                        : budget.status === 'warning'
                        ? '[&>div]:bg-warning'
                        : '[&>div]:bg-success'
                    )}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
