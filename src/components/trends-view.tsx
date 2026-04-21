import { useMemo } from 'react'
import { subDays, format, startOfDay } from 'date-fns'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'
import { ChartLine } from '@phosphor-icons/react'
import type { Expense } from '@/lib/types'

interface TrendsViewProps {
  expenses: Expense[]
}

const COLORS = [
  '#22c55e',
  '#3b82f6',
  '#a855f7',
  '#f97316',
  '#ef4444',
  '#ec4899',
  '#eab308',
  '#6b7280',
]

export function TrendsView({ expenses }: TrendsViewProps) {
  const last30DaysData = useMemo(() => {
    const days: Record<string, number> = {}
    const now = new Date()
    
    for (let i = 29; i >= 0; i--) {
      const date = subDays(now, i)
      const dateStr = format(startOfDay(date), 'MMM d')
      days[dateStr] = 0
    }

    expenses.forEach((expense) => {
      const expenseDate = new Date(expense.date)
      const daysAgo = Math.floor((now.getTime() - expenseDate.getTime()) / (1000 * 60 * 60 * 24))
      
      if (daysAgo >= 0 && daysAgo < 30) {
        const dateStr = format(startOfDay(expenseDate), 'MMM d')
        if (days[dateStr] !== undefined) {
          days[dateStr] += expense.amount
        }
      }
    })

    return Object.entries(days).map(([date, amount]) => ({
      date,
      amount: parseFloat(amount.toFixed(2)),
    }))
  }, [expenses])

  const categoryData = useMemo(() => {
    const categories: Record<string, number> = {}
    
    expenses.forEach((expense) => {
      categories[expense.category] = (categories[expense.category] || 0) + expense.amount
    })

    return Object.entries(categories)
      .map(([name, value]) => ({
        name,
        value: parseFloat(value.toFixed(2)),
      }))
      .sort((a, b) => b.value - a.value)
  }, [expenses])

  if (expenses.length === 0) {
    return (
      <Card className="border-dashed">
        <CardContent className="flex flex-col items-center justify-center py-16">
          <ChartLine size={64} className="mb-4 text-muted-foreground" weight="duotone" />
          <h3 className="mb-2 text-xl font-semibold">No data to display</h3>
          <p className="text-center text-muted-foreground">
            Add some expenses to see your spending trends over time.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Spending Over Time</CardTitle>
          <CardDescription>Daily spending for the last 30 days</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={last30DaysData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis
                dataKey="date"
                className="text-xs"
                tick={{ fontSize: 12 }}
                interval="preserveStartEnd"
              />
              <YAxis className="text-xs" tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => [`$${value.toFixed(2)}`, 'Spent']}
              />
              <Bar dataKey="amount" fill="hsl(var(--accent))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Spending by Category</CardTitle>
          <CardDescription>Total spending breakdown</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${entry.name}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                }}
                formatter={(value: number) => `$${value.toFixed(2)}`}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {categoryData.slice(0, 4).map((category, index) => (
          <Card key={category.name}>
            <CardHeader className="pb-3">
              <CardDescription>{category.name}</CardDescription>
              <CardTitle className="text-3xl font-bold tabular-nums">
                ${category.value.toFixed(2)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="h-2 w-full rounded-full"
                style={{ backgroundColor: COLORS[index] }}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
