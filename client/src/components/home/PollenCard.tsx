import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Leaf } from "lucide-react";

interface PollenCardProps {
  index: number;
  level: string;
  topAllergens: string[];
}

export default function PollenCard({ index, level, topAllergens }: PollenCardProps) {
  const getLevelColor = (level: string) => {
    switch (level) {
      case "low":
        return "hsl(142 71% 45%)"; // green-600
      case "moderate":
        return "hsl(47 96% 53%)"; // yellow-500
      case "high":
        return "hsl(25 95% 53%)"; // orange-500
      case "very_high":
        return "hsl(0 84% 60%)"; // red-500
      default:
        return "hsl(215 16% 47%)"; // slate-500
    }
  };

  const getLevelLabel = (level: string) => {
    return level.replace("_", " ").replace(/\b\w/g, (l) => l.toUpperCase());
  };

  return (
    <Card className="bg-gradient-to-br from-green-500/10 to-yellow-500/5" data-testid="card-pollen">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Leaf className="w-5 h-5 text-green-600 dark:text-green-400" data-testid="icon-pollen" />
            Pollen Levels
          </CardTitle>
          <Badge
            variant="secondary"
            className="no-default-hover-elevate"
            style={{
              backgroundColor: `color-mix(in srgb, ${getLevelColor(level)} 20%, transparent)`,
              color: getLevelColor(level),
              borderColor: getLevelColor(level),
            }}
            data-testid="badge-pollen-level"
          >
            {getLevelLabel(level)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-baseline gap-2">
          <div
            className="text-4xl font-mono font-medium"
            style={{ color: getLevelColor(level) }}
            data-testid="text-pollen-index"
          >
            {index}
          </div>
          <div className="text-sm text-muted-foreground">/ 12</div>
        </div>

        {topAllergens && topAllergens.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted-foreground">
              Top Allergens
            </div>
            <div className="flex flex-wrap gap-2" data-testid="list-allergens">
              {topAllergens.map((allergen, index) => (
                <Badge key={index} variant="outline" className="text-xs" data-testid={`badge-allergen-${index}`}>
                  {allergen}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <div className="text-xs text-muted-foreground pt-2 border-t">
          Pollen levels may affect asthma symptoms. Consider staying indoors
          when levels are high.
        </div>
      </CardContent>
    </Card>
  );
}
