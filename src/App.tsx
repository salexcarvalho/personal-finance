import { useState, useEffect } from 'react'
import { useKV } from '@github/spark/hooks'
import { Toaster } from '@/components/ui/sonner'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Plus, FileArrowUp, Camera, SignOut, User } from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ExpenseDialog } from '@/components/expense-dialog'
import { Dashboard } from '@/components/dashboard'
import { ExpensesList } from '@/components/expenses-list'
import { TrendsView } from '@/components/trends-view'
import { BudgetsView } from '@/components/budgets-view'
import { AuthPage } from '@/components/auth-page'
import { CSVImportDialog } from '@/components/csv-import-dialog'
import { OCRScanDialog } from '@/components/ocr-scan-dialog'
import { AIInsightsPanel } from '@/components/ai-insights-panel'
import { ThemeToggle } from '@/components/theme-toggle'
import { useIsMobile } from '@/hooks/use-mobile'
import { authService } from '@/lib/auth'
import { generateFinancialInsights } from '@/lib/ai-insights'
import type { Expense, Budget, AIInsight, CSVRow } from '@/lib/types'
import { toast } from 'sonner'

function App() {
  const [expenses, setExpenses] = useKV<Expense[]>('expenses', [])
  const [budgets, setBudgets] = useKV<Budget[]>('budgets', [])
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; avatarUrl?: string } | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [csvDialogOpen, setCSVDialogOpen] = useState(false)
  const [ocrDialogOpen, setOCRDialogOpen] = useState(false)
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null)
  const [aiInsights, setAIInsights] = useState<AIInsight[]>([])
  const [isLoadingInsights, setIsLoadingInsights] = useState(false)
  const isMobile = useIsMobile()

  useEffect(() => {
    const authState = authService.getAuthState()
    if (authState) {
      setIsAuthenticated(true)
      setCurrentUser(authState.user)
    }
  }, [])

  useEffect(() => {
    if (isAuthenticated && expenses && expenses.length >= 5) {
      loadAIInsights()
    }
  }, [isAuthenticated, expenses, budgets])

  const loadAIInsights = async () => {
    if (!expenses || expenses.length === 0) return
    
    setIsLoadingInsights(true)
    try {
      const insights = await generateFinancialInsights(expenses, budgets || [])
      setAIInsights(insights)
    } catch (error) {
      console.error('Failed to generate insights:', error)
    } finally {
      setIsLoadingInsights(false)
    }
  }

  const handleAuthSuccess = () => {
    const authState = authService.getAuthState()
    if (authState) {
      setIsAuthenticated(true)
      setCurrentUser(authState.user)
    }
  }

  const handleLogout = () => {
    authService.logout()
    setIsAuthenticated(false)
    setCurrentUser(null)
    toast.success('Logged out successfully')
  }

  const handleSaveExpense = (expense: Expense) => {
    if (editingExpense) {
      setExpenses((current) =>
        (current || []).map((e) => (e.id === expense.id ? expense : e))
      )
      toast.success('Expense updated')
    } else {
      setExpenses((current) => [expense, ...(current || [])])
      toast.success('Expense added')
    }
    setEditingExpense(null)
    setDialogOpen(false)
  }

  const handleDeleteExpense = (id: string) => {
    setExpenses((current) => (current || []).filter((e) => e.id !== id))
    toast.success('Expense deleted')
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

  const handleCSVImport = (rows: CSVRow[]) => {
    const newExpenses: Expense[] = rows.map((row) => ({
      id: `csv_${Date.now()}_${Math.random()}`,
      amount: row.amount,
      category: row.category || 'Other',
      description: row.description,
      date: row.date,
      merchant: row.merchant,
      source: 'csv' as const,
    }))

    setExpenses((current) => [...newExpenses, ...(current || [])])
  }

  const handleOCRSave = (data: { amount: number; date: string; description: string; category: string }) => {
    const expense: Expense = {
      id: `ocr_${Date.now()}`,
      amount: data.amount,
      category: data.category,
      description: data.description,
      date: data.date,
      source: 'ocr' as const,
    }
    setExpenses((current) => [expense, ...(current || [])])
  }

  if (!isAuthenticated) {
    return <AuthPage onAuthSuccess={handleAuthSuccess} />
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
              AI-powered expense management
            </p>
          </div>
          <div className="flex items-center gap-2">
            {!isMobile && (
              <>
                <Button
                  onClick={() => setCSVDialogOpen(true)}
                  variant="outline"
                  size="lg"
                  className="gap-2"
                >
                  <FileArrowUp size={20} />
                  Import CSV
                </Button>
                <Button
                  onClick={() => setOCRDialogOpen(true)}
                  variant="outline"
                  size="lg"
                  className="gap-2"
                >
                  <Camera size={20} />
                  Scan Receipt
                </Button>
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
              </>
            )}
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={currentUser?.avatarUrl} />
                    <AvatarFallback>
                      <User size={20} />
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{currentUser?.name}</p>
                    <p className="text-xs text-muted-foreground">{currentUser?.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="gap-2 text-destructive">
                  <SignOut size={16} />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="expenses">Expenses</TabsTrigger>
            <TabsTrigger value="trends">Trends</TabsTrigger>
            <TabsTrigger value="budgets">Budgets</TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <AIInsightsPanel insights={aiInsights} isLoading={isLoadingInsights} />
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
        <>
          <Button
            onClick={() => {
              setEditingExpense(null)
              setDialogOpen(true)
            }}
            size="lg"
            className="fixed bottom-20 right-6 h-14 w-14 rounded-full bg-accent p-0 shadow-lg hover:bg-accent/90"
          >
            <Plus size={24} weight="bold" />
          </Button>
          <div className="fixed bottom-6 right-6 flex flex-col gap-2">
            <Button
              onClick={() => setCSVDialogOpen(true)}
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full shadow-lg"
            >
              <FileArrowUp size={20} />
            </Button>
            <Button
              onClick={() => setOCRDialogOpen(true)}
              variant="outline"
              size="icon"
              className="h-12 w-12 rounded-full shadow-lg"
            >
              <Camera size={20} />
            </Button>
          </div>
        </>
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

      <CSVImportDialog
        open={csvDialogOpen}
        onOpenChange={setCSVDialogOpen}
        onImport={handleCSVImport}
      />

      <OCRScanDialog
        open={ocrDialogOpen}
        onOpenChange={setOCRDialogOpen}
        onSave={handleOCRSave}
      />

      <Toaster />
    </div>
  )
}

export default App
