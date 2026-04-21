import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Sparkle, Warning, Lightbulb, TrendUp } from '@phosphor-icons/react'
import type { AIInsight } from '@/lib/types'

interface AIInsightsPanelProps {
  insights: AIInsight[]
  isLoading?: boolean
}

export function AIInsightsPanel({ insights, isLoading }: AIInsightsPanelProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkle size={20} weight="fill" className="text-accent" />
            AI Financial Insights
          </CardTitle>
          <CardDescription>Analyzing your spending patterns...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 animate-pulse rounded-lg bg-muted" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (insights.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkle size={20} weight="fill" className="text-accent" />
            AI Financial Insights
          </CardTitle>
          <CardDescription>Add more expenses to get personalized insights</CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <Lightbulb size={16} />
            <AlertDescription>
              Log at least 5 expenses to receive AI-powered recommendations and spending analysis
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  const getIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <Warning size={18} weight="fill" />
      case 'achievement':
        return <TrendUp size={18} weight="fill" />
      default:
        return <Lightbulb size={18} weight="fill" />
    }
  }

  const getVariant = (type: string) => {
    switch (type) {
      case 'warning':
        return 'destructive' as const
      case 'achievement':
        return 'default' as const
      default:
        return 'default' as const
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkle size={20} weight="fill" className="text-accent" />
          AI Financial Insights
        </CardTitle>
        <CardDescription>
          Personalized recommendations based on your spending
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {insights.map((insight) => (
            <Alert key={insight.id} variant={getVariant(insight.type)}>
              <div className="flex items-start gap-3">
                <div className="mt-0.5">{getIcon(insight.type)}</div>
                <div className="flex-1 space-y-1">
                  <AlertTitle className="text-sm font-medium leading-none">
                    {insight.title}
                  </AlertTitle>
                  <AlertDescription className="text-sm">
                    {insight.description}
                  </AlertDescription>
                  {insight.category && (
                    <Badge variant="outline" className="mt-2">
                      {insight.category}
                    </Badge>
                  )}
                </div>
              </div>
            </Alert>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
