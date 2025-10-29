import { getAqiCategory } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { format } from "date-fns";

interface ForecastItem {
  date: Date;
  aqi: number;
  category: string;
}

interface ForecastStripProps {
  forecasts: ForecastItem[];
}

export default function ForecastStrip({ forecasts }: ForecastStripProps) {
  if (!forecasts || forecasts.length === 0) return null;

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-foreground px-1">
        Forecast
      </h3>
      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
        {forecasts.map((forecast, index) => {
          const category = getAqiCategory(forecast.aqi);
          return (
            <Card
              key={index}
              className="flex-shrink-0 w-24 p-3 space-y-2"
              data-testid={`forecast-item-${index}`}
            >
              <div className="text-xs text-muted-foreground text-center">
                {format(forecast.date, "EEE")}
              </div>
              <div 
                className="text-2xl font-mono font-medium text-center"
                style={{ color: category.color }}
              >
                {forecast.aqi}
              </div>
              <div className="w-3 h-3 rounded-full mx-auto" style={{ backgroundColor: category.color }} />
            </Card>
          );
        })}
      </div>
    </div>
  );
}
