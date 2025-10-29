import { useState, useEffect } from "react";
import TopBar from "@/components/layout/TopBar";
import BottomNav from "@/components/layout/BottomNav";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Navigation, Loader2 } from "lucide-react";
import { getAqiCategory } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";

interface Station {
  id: string;
  name: string;
  lat: number;
  lng: number;
  aqi: number;
  pollutant: string;
  city: string;
}

export default function Map() {
  const { toast } = useToast();
  const { updateUserProfile } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStation, setSelectedStation] = useState<Station | null>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [searching, setSearching] = useState(false);
  const [loadingStations, setLoadingStations] = useState(false);

  useEffect(() => {
    getUserLocation();
  }, []);

  useEffect(() => {
    if (userLocation) {
      fetchNearbyStations(userLocation.lat, userLocation.lng);
    }
  }, [userLocation]);

  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error("Geolocation error:", error);
          // Fallback to San Francisco
          setUserLocation({ lat: 37.7749, lng: -122.4194 });
        }
      );
    } else {
      // Fallback to San Francisco
      setUserLocation({ lat: 37.7749, lng: -122.4194 });
    }
  };

  const fetchNearbyStations = async (lat: number, lng: number) => {
    setLoadingStations(true);
    try {
      // Fetch AQI data for the location
      const response = await fetch(`/api/aqi/current?lat=${lat}&lng=${lng}`);
      if (!response.ok) throw new Error("Failed to fetch station data");

      const data = await response.json();

      // Create a station from the AQI data
      const station: Station = {
        id: `${lat}-${lng}`,
        name: data.reportingArea || data.city || "Monitoring Station",
        lat,
        lng,
        aqi: data.aqi,
        pollutant: data.pollutant || "PM2.5",
        city: data.city,
      };

      setStations([station]);
      
      // Auto-select if this is the only station
      if (!selectedStation) {
        setSelectedStation(station);
      }
    } catch (error) {
      console.error("Failed to fetch stations:", error);
      toast({
        title: "Failed to load stations",
        description: "Could not fetch air quality monitoring stations.",
        variant: "destructive",
      });
    } finally {
      setLoadingStations(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;

    setSearching(true);
    try {
      // Geocode the search query
      const response = await fetch(`/api/location/geocode?query=${encodeURIComponent(searchQuery)}`);
      if (!response.ok) throw new Error("Geocoding failed");

      const locations = await response.json();
      
      if (locations.length === 0) {
        toast({
          title: "Location not found",
          description: "Could not find that location. Try a different search.",
          variant: "destructive",
        });
        return;
      }

      // Use the first result
      const location = locations[0];
      setUserLocation({ lat: location.lat, lng: location.lng });
      
      // Fetch stations for this location
      await fetchNearbyStations(location.lat, location.lng);

      toast({
        title: "Location found",
        description: `Showing air quality for ${location.city || location.displayName}`,
      });
    } catch (error) {
      toast({
        title: "Search failed",
        description: "Could not find that location.",
        variant: "destructive",
      });
    } finally {
      setSearching(false);
    }
  };

  const setAsDefaultLocation = async () => {
    if (!selectedStation) return;

    try {
      await updateUserProfile({
        defaultLocation: {
          city: selectedStation.city,
          lat: selectedStation.lat,
          lng: selectedStation.lng,
        },
      });

      toast({
        title: "Location updated",
        description: `Default location set to ${selectedStation.city}`,
      });
    } catch (error) {
      toast({
        title: "Update failed",
        description: "Could not update location.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      <TopBar title="Air Quality Map" showBack />

      <div className="max-w-md mx-auto p-4 space-y-4">
        {/* Search Bar */}
        <Card className="p-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                placeholder="Search city or ZIP code..."
                className="pl-10"
                data-testid="input-search-location"
                disabled={searching}
              />
            </div>
            <Button onClick={handleSearch} disabled={searching} data-testid="button-search">
              {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
            </Button>
          </div>
        </Card>

        {/* Map Visualization - Simplified with location pin */}
        <Card className="aspect-square bg-gradient-to-br from-primary/5 to-primary/10 relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center">
            {userLocation && !loadingStations ? (
              <div className="text-center space-y-4">
                <div className="relative">
                  <MapPin className="w-16 h-16 mx-auto text-primary animate-bounce" style={{ animationDuration: '2s' }} />
                  {selectedStation && (
                    <div 
                      className="absolute -top-8 left-1/2 -translate-x-1/2 text-4xl font-mono font-bold whitespace-nowrap"
                      style={{ color: getAqiCategory(selectedStation.aqi).color }}
                    >
                      {selectedStation.aqi}
                    </div>
                  )}
                </div>
                <div className="text-sm font-medium text-foreground">
                  {selectedStation?.city || "Your Location"}
                </div>
                <div className="text-xs text-muted-foreground">
                  {userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)}
                </div>
              </div>
            ) : (
              <div className="text-center space-y-3">
                <Loader2 className="w-12 h-12 mx-auto text-muted-foreground animate-spin" />
                <div className="text-sm text-muted-foreground">
                  Loading air quality stations...
                </div>
              </div>
            )}
          </div>

          {/* Current Location Button */}
          <Button
            variant="default"
            size="icon"
            className="absolute bottom-4 right-4"
            onClick={getUserLocation}
            data-testid="button-current-location"
          >
            <Navigation className="w-5 h-5" />
          </Button>
        </Card>

        {/* Station Details */}
        {selectedStation && (
          <Card className="p-4 space-y-4">
            <div className="space-y-2">
              <h3 className="font-medium text-foreground">{selectedStation.name}</h3>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="w-4 h-4" />
                <span>{selectedStation.city}</span>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-center">
                <div
                  className="text-4xl font-mono font-bold mb-1"
                  style={{ color: getAqiCategory(selectedStation.aqi).color }}
                >
                  {selectedStation.aqi}
                </div>
                <Badge variant="secondary" className="text-xs">
                  {selectedStation.pollutant}
                </Badge>
              </div>

              <div className="flex-1 text-sm text-muted-foreground">
                {getAqiCategory(selectedStation.aqi).label}
              </div>
            </div>

            <Button
              className="w-full"
              onClick={setAsDefaultLocation}
              data-testid="button-set-default-location"
            >
              Set as Default Location
            </Button>
          </Card>
        )}

        {/* Nearby Stations List */}
        {stations.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-foreground px-1">Nearby Stations</h3>
            {stations.map((station) => (
              <Card
                key={station.id}
                className={`p-4 cursor-pointer hover-elevate ${
                  selectedStation?.id === station.id ? "ring-2 ring-primary" : ""
                }`}
                onClick={() => setSelectedStation(station)}
                data-testid={`station-${station.id}`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-foreground mb-1">{station.name}</div>
                    <div className="text-sm text-muted-foreground">{station.city}</div>
                  </div>
                  <div className="text-right">
                    <div
                      className="text-2xl font-mono font-bold"
                      style={{ color: getAqiCategory(station.aqi).color }}
                    >
                      {station.aqi}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Info Card */}
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex gap-3">
            <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground leading-relaxed">
              Search for any city or ZIP code to view air quality monitoring stations and AQI levels in that area.
            </div>
          </div>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
