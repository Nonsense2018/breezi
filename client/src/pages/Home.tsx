import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import AqiCard from "@/components/home/AqiCard";
import ForecastStrip from "@/components/home/ForecastStrip";
import PollenCard from "@/components/home/PollenCard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrentAqi, useAqiForecast } from "@/hooks/useAqi";
import { useCurrentPollen } from "@/hooks/usePollen";
import { PlusCircle, Bell, Map as MapIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [, setLocation] = useLocation();
  const { userProfile } = useAuth();
  const { toast } = useToast();
  const [userLat, setUserLat] = useState<number>();
  const [userLng, setUserLng] = useState<number>();
  
  const { data: aqiData, isLoading, refetch } = useCurrentAqi(
    userProfile?.defaultLocation?.lat || userLat,
    userProfile?.defaultLocation?.lng || userLng
  );
  
  const { data: forecastData } = useAqiForecast(
    userProfile?.defaultLocation?.lat || userLat,
    userProfile?.defaultLocation?.lng || userLng
  );
  
  const { data: pollenData } = useCurrentPollen(
    userProfile?.defaultLocation?.lat || userLat,
    userProfile?.defaultLocation?.lng || userLng
  );

  useEffect(() => {
    // Get user's current location on mount
    if (!userProfile?.defaultLocation && !userLat) {
      getCurrentLocation();
    }
  }, [userProfile]);

  const handleRefresh = () => {
    refetch();
  };

  const getCurrentLocation = async () => {
    return new Promise<{ lat: number; lng: number; city: string }>((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation not supported"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          setUserLat(lat);
          setUserLng(lng);
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Fallback to a default location (San Francisco)
          setUserLat(37.7749);
          setUserLng(-122.4194);
        }
      );
    });
  };

  const quickActions = [
    {
      icon: PlusCircle,
      label: "Log Symptom",
      onClick: () => setLocation("/log"),
      variant: "default" as const,
    },
    {
      icon: Bell,
      label: "Set Alert",
      onClick: () => setLocation("/alerts"),
      variant: "outline" as const,
    },
    {
      icon: MapIcon,
      label: "View Map",
      onClick: () => setLocation("/map"),
      variant: "outline" as const,
    },
  ];

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="Breezi" showSettings />

      <div className="max-w-md mx-auto p-4 space-y-6">
        {/* Welcome Message */}
        <div className="space-y-1">
          <h2 className="text-2xl font-medium text-foreground">
            Hello, {userProfile?.displayName || "there"}
          </h2>
          <p className="text-muted-foreground">
            Here's today's air quality update
          </p>
        </div>

        {/* AQI Card */}
        {isLoading && !aqiData ? (
          <Card className="h-80 animate-pulse bg-muted" />
        ) : aqiData ? (
          <AqiCard
            aqi={aqiData.aqi}
            pollutant={aqiData.pollutant}
            city={aqiData.city}
            lastUpdated={aqiData.observedAt}
            onRefresh={handleRefresh}
            loading={isLoading}
          />
        ) : null}

        {/* Forecast */}
        {forecastData && forecastData.length > 0 && (
          <ForecastStrip forecasts={forecastData} />
        )}

        {/* Pollen Information */}
        {pollenData && (
          <PollenCard
            index={pollenData.index}
            level={pollenData.level}
            topAllergens={pollenData.topAllergens}
          />
        )}

        {/* Quick Actions */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-foreground px-1">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Button
                  key={index}
                  variant={action.variant}
                  onClick={action.onClick}
                  className="h-auto py-4 justify-start gap-3"
                  data-testid={`button-${action.label.toLowerCase().replace(" ", "-")}`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-base">{action.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
