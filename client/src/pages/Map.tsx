import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { Icon } from "leaflet";
import "leaflet/dist/leaflet.css";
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

// Component to recenter map when location changes
function MapRecenter({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 12);
  }, [center, map]);
  return null;
}

// Custom marker icon based on AQI level
function getMarkerIcon(aqi: number) {
  const category = getAqiCategory(aqi);
  const color = category.color;
  
  const svgIcon = `
    <svg width="32" height="42" viewBox="0 0 32 42" xmlns="http://www.w3.org/2000/svg">
      <path d="M16 0C7.2 0 0 7.2 0 16c0 12 16 26 16 26s16-14 16-26C32 7.2 24.8 0 16 0z" fill="${color}"/>
      <circle cx="16" cy="16" r="8" fill="white"/>
      <text x="16" y="20" text-anchor="middle" font-size="10" font-weight="bold" fill="${color}">${aqi}</text>
    </svg>
  `;
  
  return new Icon({
    iconUrl: `data:image/svg+xml;base64,${btoa(svgIcon)}`,
    iconSize: [32, 42],
    iconAnchor: [16, 42],
    popupAnchor: [0, -42],
  });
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

        {/* Interactive Map */}
        <Card className="overflow-hidden" data-testid="card-map">
          <div className="h-96 relative">
            {userLocation && !loadingStations ? (
              <MapContainer
                center={[userLocation.lat, userLocation.lng]}
                zoom={12}
                style={{ height: "100%", width: "100%" }}
                className="z-0"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <MapRecenter center={[userLocation.lat, userLocation.lng]} />
                
                {stations.map((station) => (
                  <Marker
                    key={station.id}
                    position={[station.lat, station.lng]}
                    icon={getMarkerIcon(station.aqi)}
                    eventHandlers={{
                      click: () => setSelectedStation(station),
                    }}
                  >
                    <Popup>
                      <div className="text-sm space-y-1">
                        <div className="font-medium">{station.name}</div>
                        <div className="text-muted-foreground">{station.city}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <span
                            className="text-2xl font-mono font-bold"
                            style={{ color: getAqiCategory(station.aqi).color }}
                          >
                            {station.aqi}
                          </span>
                          <span className="text-xs">
                            {getAqiCategory(station.aqi).label}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {station.pollutant}
                        </div>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-muted/20">
                <div className="text-center space-y-3">
                  <Loader2 className="w-12 h-12 mx-auto text-muted-foreground animate-spin" />
                  <div className="text-sm text-muted-foreground">
                    Loading map and air quality stations...
                  </div>
                </div>
              </div>
            )}

            {/* Current Location Button */}
            <Button
              variant="default"
              size="icon"
              className="absolute bottom-4 right-4 z-[1000] shadow-lg"
              onClick={getUserLocation}
              data-testid="button-current-location"
            >
              <Navigation className="w-5 h-5" />
            </Button>
          </div>
        </Card>

        {/* Station Details */}
        {selectedStation && (
          <Card className="p-4 space-y-4" data-testid="card-station-details">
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
                  data-testid="text-station-aqi"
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

        {/* Info Card */}
        <Card className="p-4 bg-primary/5 border-primary/20">
          <div className="flex gap-3">
            <MapPin className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <div className="text-sm text-muted-foreground leading-relaxed">
              Click on markers to view air quality details. Search for any city or ZIP code to explore different locations.
            </div>
          </div>
        </Card>
      </div>

      <BottomNav />
    </div>
  );
}
