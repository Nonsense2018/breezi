import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, TrendingUp, Lightbulb, Shield } from "lucide-react";
import type { RiskAnalysis } from "@/lib/riskAnalysis";

interface RiskScoreCardProps {
  analysis: RiskAnalysis;
}

export default function RiskScoreCard({ analysis }: RiskScoreCardProps) {
  const getRiskColor = (risk: RiskAnalysis["overallRisk"]) => {
    switch (risk) {
      case "low":
        return { bg: "hsl(142 71% 45%)", text: "Low Risk" };
      case "moderate":
        return { bg: "hsl(47 96% 53%)", text: "Moderate Risk" };
      case "high":
        return { bg: "hsl(25 95% 53%)", text: "High Risk" };
      case "very_high":
        return { bg: "hsl(0 84% 60%)", text: "Very High Risk" };
    }
  };

  const { bg, text} = getRiskColor(analysis.overallRisk);

  return (
    <Card data-testid="card-risk-analysis">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Asthma Risk Analysis</CardTitle>
          <Badge
            variant="secondary"
            className="no-default-hover-elevate"
            style={{
              backgroundColor: `color-mix(in srgb, ${bg} 20%, transparent)`,
              color: bg,
              borderColor: bg,
            }}
            data-testid="badge-risk-level"
          >
            {text}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Risk Score */}
        <div>
          <div className="flex items-baseline gap-2 mb-2">
            <div className="text-3xl font-mono font-medium" style={{ color: bg }} data-testid="text-risk-score">
              {analysis.riskScore}
            </div>
            <div className="text-sm text-muted-foreground">/ 100</div>
          </div>
          <Progress value={analysis.riskScore} className="h-2" data-testid="progress-risk-score" />
        </div>

        {/* Insights */}
        {analysis.insights.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <TrendingUp className="w-4 h-4 text-primary" />
              Key Insights
            </div>
            <div className="space-y-2">
              {analysis.insights.map((insight, index) => (
                <div
                  key={index}
                  className="text-xs text-muted-foreground bg-muted/50 p-2 rounded-md"
                  data-testid={`insight-${index}`}
                >
                  {insight}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Triggers */}
        {analysis.triggers.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <AlertTriangle className="w-4 h-4 text-orange-500" />
              Top Triggers
            </div>
            <div className="space-y-2">
              {analysis.triggers.slice(0, 3).map((trigger, index) => (
                <div key={index} className="flex items-center justify-between text-xs">
                  <span className="capitalize text-foreground">{trigger.name}</span>
                  <span className="text-muted-foreground">
                    {trigger.frequency} times
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recommendations */}
        {analysis.recommendations.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Lightbulb className="w-4 h-4 text-yellow-500" />
              Recommendations
            </div>
            <div className="space-y-2">
              {analysis.recommendations.map((rec, index) => (
                <div
                  key={index}
                  className="text-xs text-foreground bg-primary/5 p-2 rounded-md border border-primary/20"
                  data-testid={`recommendation-${index}`}
                >
                  {rec}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-2 border-t text-xs text-muted-foreground">
          <Shield className="w-3 h-3 inline mr-1" />
          Analysis based on your symptom history and environmental conditions
        </div>
      </CardContent>
    </Card>
  );
}
