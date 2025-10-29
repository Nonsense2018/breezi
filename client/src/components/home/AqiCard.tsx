import { getAqiCategory } from "@shared/schema";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, RefreshCw, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AqiCardProps {
  aqi: number;
  pollutant?: string;
  city?: string;
  lastUpdated?: Date;
  onRefresh?: () => void;
  loading?: boolean;
}

export default function AqiCard({ 
  aqi, 
  pollutant = "PM2.5", 
  city = "Your Location",
  lastUpdated,
  onRefresh,
  loading = false,
}: AqiCardProps) {
  const category = getAqiCategory(aqi);

  return (
    <Card 
      className="relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${category.color}15 0%, ${category.color}05 100%)`,
      }}
    >
      <div className="p-6 space-y-6">
        {/* Location Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-foreground">{city}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={loading}
            data-testid="button-refresh"
            className="h-8 w-8"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </Button>
        </div>

        {/* AQI Number */}
        <div className="text-center space-y-3">
          <div 
            className="text-7xl font-mono font-bold"
            style={{ color: category.color }}
            data-testid="text-aqi-value"
          >
            {aqi}
          </div>
          <div className="space-y-2">
            <div 
              className="text-xl font-medium"
              style={{ color: category.color }}
            >
              {category.label}
            </div>
            <Badge 
              variant="secondary" 
              className="font-mono text-xs"
              data-testid="badge-pollutant"
            >
              {pollutant}
            </Badge>
          </div>
        </div>

        {/* Health Message */}
        <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
          <AlertCircle className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
          <div className="text-sm text-muted-foreground leading-relaxed">
            {aqi <= 50 && "Air quality is good. Enjoy outdoor activities!"}
            {aqi > 50 && aqi <= 100 && "Air quality is acceptable for most people."}
            {aqi > 100 && aqi <= 150 && "Sensitive groups should limit prolonged outdoor exertion."}
            {aqi > 150 && aqi <= 200 && "Everyone should reduce prolonged outdoor exertion."}
            {aqi > 200 && aqi <= 300 && "Health alert: Everyone may experience health effects."}
            {aqi > 300 && "Health warning: Everyone should avoid outdoor activities."}
          </div>
        </div>

        {/* Last Updated */}
        {lastUpdated && (
          <div className="text-xs text-muted-foreground text-center">
            Updated {new Date(lastUpdated).toLocaleTimeString()}
          </div>
        )}
      </div>
    </Card>
  );
}
