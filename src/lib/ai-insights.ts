import type { Expense, Budget, AIInsight } from './types'

export async function generateFinancialInsights(
  expenses: Expense[],
  budgets: Budget[]
): Promise<AIInsight[]> {
  if (expenses.length === 0) {
    return []
  }

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const monthlyExpenses = expenses.filter((e) => {
    const date = new Date(e.date)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  })

  const categoryTotals = calculateCategoryTotals(monthlyExpenses)
  const totalSpending = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0)

  const analysisData = {
    totalSpending: totalSpending.toFixed(2),
    expenseCount: monthlyExpenses.length,
    categories: Object.entries(categoryTotals).map(([cat, amount]) => ({
      category: cat,
      amount: amount.toFixed(2),
      percentage: ((amount / totalSpending) * 100).toFixed(1),
    })),
    budgets: budgets.map((b) => ({
      category: b.category,
      limit: b.limit,
      spent: (categoryTotals[b.category] || 0).toFixed(2),
      percentage: (((categoryTotals[b.category] || 0) / b.limit) * 100).toFixed(1),
    })),
  }

  const prompt = window.spark.llmPrompt`You are a personal finance advisor. Analyze this spending data and provide 3-5 specific, actionable insights.

Current month spending data:
${JSON.stringify(analysisData, null, 2)}

Generate insights about:
1. Budget warnings (if spending exceeds 80% of budget or goes over budget)
2. Spending pattern observations (highest spending categories, unusual patterns)
3. Specific savings recommendations based on the actual data

For each insight, provide:
- type: "warning" (for budget concerns), "suggestion" (for optimization ideas), or "achievement" (for positive behavior)
- title: Short, attention-grabbing headline (max 50 characters)
- description: Specific, actionable advice (max 150 characters)
- category: The spending category it relates to (if applicable)
- priority: "high", "medium", or "low"

Return JSON with a single property "insights" containing an array of insight objects.`

  try {
    const response = await window.spark.llm(prompt, 'gpt-4o-mini', true)
    const result = JSON.parse(response)

    if (!result.insights || !Array.isArray(result.insights)) {
      return getFallbackInsights(categoryTotals, budgets, totalSpending)
    }

    return result.insights.map((insight: any, index: number) => ({
      id: `insight_${Date.now()}_${index}`,
      type: insight.type || 'suggestion',
      title: insight.title || 'Financial Insight',
      description: insight.description || '',
      category: insight.category,
      actionable: true,
      priority: insight.priority || 'medium',
    }))
  } catch (error) {
    console.error('AI insight generation failed:', error)
    return getFallbackInsights(categoryTotals, budgets, totalSpending)
  }
}

function calculateCategoryTotals(expenses: Expense[]): Record<string, number> {
  return expenses.reduce(
    (acc, expense) => {
      acc[expense.category] = (acc[expense.category] || 0) + expense.amount
      return acc
    },
    {} as Record<string, number>
  )
}

function getFallbackInsights(
  categoryTotals: Record<string, number>,
  budgets: Budget[],
  totalSpending: number
): AIInsight[] {
  const insights: AIInsight[] = []

  budgets.forEach((budget) => {
    const spent = categoryTotals[budget.category] || 0
    const percentage = (spent / budget.limit) * 100

    if (percentage > 100) {
      insights.push({
        id: `insight_${Date.now()}_${budget.category}`,
        type: 'warning',
        title: `${budget.category} Over Budget`,
        description: `You've exceeded your ${budget.category} budget by $${(spent - budget.limit).toFixed(2)}. Consider reducing spending in this category.`,
        category: budget.category,
        actionable: true,
        priority: 'high',
      })
    } else if (percentage > 80) {
      insights.push({
        id: `insight_${Date.now()}_${budget.category}`,
        type: 'warning',
        title: `${budget.category} Near Limit`,
        description: `You've used ${percentage.toFixed(0)}% of your ${budget.category} budget. $${(budget.limit - spent).toFixed(2)} remaining.`,
        category: budget.category,
        actionable: true,
        priority: 'medium',
      })
    }
  })

  const sortedCategories = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1])

  if (sortedCategories.length > 0) {
    const [topCategory, topAmount] = sortedCategories[0]
    const topPercentage = ((topAmount / totalSpending) * 100).toFixed(0)

    insights.push({
      id: `insight_${Date.now()}_top`,
      type: 'suggestion',
      title: `${topCategory} is Your Top Expense`,
      description: `${topPercentage}% of your spending ($${topAmount.toFixed(2)}) goes to ${topCategory}. Look for ways to optimize this category.`,
      category: topCategory,
      actionable: true,
      priority: 'medium',
    })
  }

  if (insights.length === 0) {
    insights.push({
      id: `insight_${Date.now()}_good`,
      type: 'achievement',
      title: 'Great Job!',
      description: 'Your spending is on track. Keep up the good financial habits!',
      actionable: false,
      priority: 'low',
    })
  }

  return insights
}
