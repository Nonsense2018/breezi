// Use native fetch instead of axios for client-side requests

export type LocationPermissionStatus = "granted" | "denied" | "prompt" | "unsupported";

export interface LocationResult {
  lat: number;
  lng: number;
  city: string;
  zip?: string;
  source: "gps" | "zip" | "fallback";
}

export interface GeocodeResult {
  lat: number;
  lng: number;
  city: string;
  zip?: string;
  state?: string;
  country?: string;
}

/**
 * LocationService handles GPS permissions, reverse geocoding, and ZIP code fallback
 */
export class LocationService {
  /**
   * Request GPS permission and get user location
   * Returns location data with reverse-geocoded city/ZIP
   * Throws error if GPS denied or unavailable
   */
  static async requestGPSLocation(): Promise<LocationResult> {
    if (!navigator.geolocation) {
      throw new Error("Geolocation not supported by your browser");
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          try {
            // Reverse geocode to get city and ZIP
            const geocoded = await this.reverseGeocode(lat, lng);
            
            resolve({
              lat,
              lng,
              city: geocoded.city,
              zip: geocoded.zip,
              source: "gps",
            });
          } catch (error) {
            // If reverse geocoding fails, still return coordinates
            console.warn("Reverse geocoding failed:", error);
            resolve({
              lat,
              lng,
              city: "Unknown Location",
              source: "gps",
            });
          }
        },
        (error) => {
          // GPS permission denied or error
          const errorMessage = this.getGeolocationErrorMessage(error);
          reject(new Error(errorMessage));
        },
        {
          enableHighAccuracy: false,
          timeout: 10000,
          maximumAge: 300000, // Cache for 5 minutes
        }
      );
    });
  }

  /**
   * Geocode a ZIP code to coordinates and city name
   * Uses OpenStreetMap Nominatim API
   */
  static async geocodeZIP(zip: string): Promise<LocationResult> {
    if (!zip || zip.trim().length < 5) {
      throw new Error("Please enter a valid ZIP code");
    }

    try {
      const url = new URL("https://nominatim.openstreetmap.org/search");
      url.searchParams.set("postalcode", zip.trim());
      url.searchParams.set("country", "us");
      url.searchParams.set("format", "json");
      url.searchParams.set("limit", "1");

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error("Unable to find location. Please check your ZIP code.");
      }

      const data = await response.json();

      if (!data || data.length === 0) {
        throw new Error("ZIP code not found. Please check and try again.");
      }

      const result = data[0];
      const lat = parseFloat(result.lat);
      const lng = parseFloat(result.lon);
      
      // Extract city name from display_name
      const city = this.extractCityFromDisplayName(result.display_name);

      return {
        lat,
        lng,
        city,
        zip: zip.trim(),
        source: "zip",
      };
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error("Unable to find location. Please check your ZIP code.");
    }
  }

  /**
   * Reverse geocode coordinates to city and ZIP
   * Uses OpenStreetMap Nominatim API
   */
  static async reverseGeocode(lat: number, lng: number): Promise<GeocodeResult> {
    try {
      const url = new URL("https://nominatim.openstreetmap.org/reverse");
      url.searchParams.set("lat", lat.toString());
      url.searchParams.set("lon", lng.toString());
      url.searchParams.set("format", "json");
      url.searchParams.set("addressdetails", "1");

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error("Unable to determine location details");
      }

      const data = await response.json();
      const address = data.address;
      
      return {
        lat,
        lng,
        city: address.city || address.town || address.village || address.county || "Unknown",
        zip: address.postcode,
        state: address.state,
        country: address.country,
      };
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
      throw new Error("Unable to determine location details");
    }
  }

  /**
   * Check GPS permission status without requesting
   */
  static async checkPermissionStatus(): Promise<LocationPermissionStatus> {
    if (!navigator.geolocation) {
      return "unsupported";
    }

    if (!navigator.permissions) {
      return "prompt"; // Assume prompt if permissions API not available
    }

    try {
      const result = await navigator.permissions.query({ name: "geolocation" as PermissionName });
      return result.state as LocationPermissionStatus;
    } catch {
      return "prompt";
    }
  }

  /**
   * Get user-friendly error message from GeolocationPositionError
   */
  private static getGeolocationErrorMessage(error: GeolocationPositionError): string {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return "GPS_DENIED";
      case error.POSITION_UNAVAILABLE:
        return "Location information unavailable. Please enter your ZIP code.";
      case error.TIMEOUT:
        return "Location request timed out. Please enter your ZIP code.";
      default:
        return "Unable to get location. Please enter your ZIP code.";
    }
  }

  /**
   * Extract city name from Nominatim display_name
   * Example: "San Francisco, California, United States" -> "San Francisco"
   */
  private static extractCityFromDisplayName(displayName: string): string {
    const parts = displayName.split(",").map((p) => p.trim());
    // Return first part (usually city)
    return parts[0] || "Unknown";
  }
}
