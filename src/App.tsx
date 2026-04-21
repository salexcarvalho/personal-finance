import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { ExpenseDialog } from '@/components/expense-dialog'
import { Dashboard } from '@/components/dashboard'
import { ExpensesList } from '@/components/expenses-list'
import { TrendsView } from '@/components/trends-view'
import { BudgetsView } from '@/components/budgets-view'
import { useIsMobile } from '@/hooks/use-mobile'
import type { Expense, Budget } from '@/lib/types'

function App() {
  const [expenses, setExpenses] = useKV<Expense[]>('expenses', [])
  const [budgets, setBudgets] = useKV<Budget[]>('budgets', [])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const isMobile = useIsMobile()

  const handleSaveExpense = (expense: Expense) => {
    if (editingExpense) {
      setExpenses((current) =>
        (current || []).map((e) => (e.id === expense.id ? expense : e))
      )
    } else {
      setExpenses((current) => [expense, ...(current || [])])
    }
    setEditingExpense(null)
    setDialogOpen(false)
  }

  const handleDeleteExpense = (id: string) => {
    setExpenses((current) => (current || []).filter((e) => e.id !== id))
  }

  const handleEditExpense = (expense: Expense) => {
    setEditingExpense(expense)
    setDialogOpen(true)
  }

  const handleUpdateBudget = (category: string, limit: number) => {
    setBudgets((current) => {
      const currentBudgets = current || []
      const existing = currentBudgets.find((b) => b.category === category)
      if (existing) {
        return currentBudgets.map((b) =>
          b.category === category ? { ...b, limit } : b
        )
      }
      return [...currentBudgets, { category, limit }]
    })
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl" style={{ letterSpacing: '-0.5px' }}>
              Finance Tracker
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track your spending and stay on budget
            </p>
          </div>
          {!isMobile && (
            <Button
              onClick={() => {
                setEditingExpense(null)
                setDialogOpen(true)
              }}
              size="lg"
              className="gap-2 bg-accent hover:bg-accent/90"
            >
              <Plus size={20} weight="bold" />
              Add Expense
            </Button>
          )}
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="budgets">Budgets</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <Dashboard
              expenses={expenses || []}
              budgets={budgets || []}
              onAddExpense={() => setDialogOpen(true)}
            />
          </TabsContent>

          <TabsContent value="expenses" className="space-y-6">
            <ExpensesList
              expenses={expenses || []}
              onEdit={handleEditExpense}
              onDelete={handleDeleteExpense}
            />
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <TrendsView expenses={expenses || []} />
          </TabsContent>

          <TabsContent value="budgets" className="space-y-6">
            <BudgetsView
              expenses={expenses || []}
              budgets={budgets || []}
              onUpdateBudget={handleUpdateBudget}
            />
          </TabsContent>
        </Tabs>
      </div>

      {isMobile && (
        <Button
          onClick={() => {
            setEditingExpense(null)
            setDialogOpen(true)
          }}
          size="lg"
          className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-accent p-0 shadow-lg hover:bg-accent/90"
        >
          <Plus size={24} weight="bold" />
        </Button>
      )}

      <ExpenseDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open)
          if (!open) setEditingExpense(null)
        }}
        expense={editingExpense}
        onSave={handleSaveExpense}
      />

      <Toaster />
    </div>
  )
}

export default App
