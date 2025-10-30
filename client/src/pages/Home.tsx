import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import AqiCard from "@/components/home/AqiCard";
import ForecastStrip from "@/components/home/ForecastStrip";
import PollenCard from "@/components/home/PollenCard";
import LocationPrompt from "@/components/home/LocationPrompt";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { useCurrentAqi, useAqiForecast } from "@/hooks/useAqi";
import { useCurrentPollen } from "@/hooks/usePollen";
import { PlusCircle, Bell, Map as MapIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { LocationService } from "@/lib/locationService";

export default function Home() {
  const [, setLocation] = useLocation();
  const { userProfile, updateUserProfile } = useAuth();
  const { toast } = useToast();
  const [userLat, setUserLat] = useState<number>();
  const [userLng, setUserLng] = useState<number>();
  const [showZipPrompt, setShowZipPrompt] = useState(false);
  const [zipLoading, setZipLoading] = useState(false);
  const [zipError, setZipError] = useState<string | null>(null);
  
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
      requestLocation();
    }
  }, [userProfile]);

  const handleRefresh = () => {
    refetch();
  };

  /**
   * Request location permission: try GPS first, prompt for ZIP if denied
   */
  const requestLocation = async () => {
    try {
      // Try GPS first
      const location = await LocationService.requestGPSLocation();
      
      // Save to temporary state
      setUserLat(location.lat);
      setUserLng(location.lng);
      
      try {
        // Save to Firestore (no PII - just city, lat, lng, optional ZIP)
        await updateUserProfile({
          defaultLocation: {
            city: location.city,
            lat: location.lat,
            lng: location.lng,
            zip: location.zip, // Optional, only if reverse geocoding found it
          },
        });

        toast({
          title: "Location set",
          description: `Using ${location.city}`,
        });
      } catch (firestoreError) {
        console.error("Failed to save location to Firestore:", firestoreError);
        toast({
          title: "Location saved locally",
          description: `Using ${location.city} (not saved to cloud)`,
          variant: "default",
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      
      // For any geolocation error, show ZIP prompt as fallback
      // This includes: GPS_DENIED, POSITION_UNAVAILABLE, TIMEOUT, and geolocation not supported
      setShowZipPrompt(true);
      
      // Show appropriate toast message
      if (errorMessage === "GPS_DENIED") {
        toast({
          title: "Location permission denied",
          description: "Please enter your ZIP code to continue",
        });
      } else if (errorMessage.includes("not supported")) {
        toast({
          title: "Location not available",
          description: "Please enter your ZIP code to continue",
        });
      } else {
        toast({
          title: "Unable to get location",
          description: "Please enter your ZIP code",
        });
      }
    }
  };

  /**
   * Handle ZIP code submission from dialog
   */
  const handleZipSubmit = async (zip: string) => {
    setZipLoading(true);
    setZipError(null);

    try {
      const location = await LocationService.geocodeZIP(zip);
      
      // Save to temporary state
      setUserLat(location.lat);
      setUserLng(location.lng);
      
      try {
        // Save to Firestore (no PII - just city, lat, lng, ZIP)
        await updateUserProfile({
          defaultLocation: {
            city: location.city,
            lat: location.lat,
            lng: location.lng,
            zip: location.zip,
          },
        });

        setShowZipPrompt(false);
        setZipError(null);
        setZipLoading(false);
        
        toast({
          title: "Location set",
          description: `Using ${location.city}`,
        });
      } catch (firestoreError) {
        console.error("Failed to save location to Firestore:", firestoreError);
        setShowZipPrompt(false);
        setZipError(null);
        setZipLoading(false);
        
        toast({
          title: "Location saved locally",
          description: `Using ${location.city} (not saved to cloud)`,
          variant: "default",
        });
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unable to find location";
      setZipError(errorMessage);
      setZipLoading(false);
    }
  };

  /**
   * Handle ZIP dialog cancellation - reset state
   */
  const handleZipCancel = () => {
    setShowZipPrompt(false);
    setZipError(null);
    setZipLoading(false);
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

      {/* ZIP Code Prompt Dialog */}
      <LocationPrompt
        open={showZipPrompt}
        onSubmit={handleZipSubmit}
        onCancel={handleZipCancel}
        loading={zipLoading}
        error={zipError}
      />
    </div>
  );
}
