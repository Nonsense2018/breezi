import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { AqiReading, AqiForecast } from "@shared/schema";

export function useCurrentAqi(lat?: number, lng?: number) {
  return useQuery<AqiReading>({
    queryKey: ["/api/aqi/current", lat, lng],
    enabled: !!lat && !!lng,
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchInterval: 30 * 60 * 1000, // Auto-refresh every 30 minutes
  });
}

export function useAqiForecast(lat?: number, lng?: number) {
  return useQuery<AqiForecast[]>({
    queryKey: ["/api/aqi/forecast", lat, lng],
    enabled: !!lat && !!lng,
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}

export function useGeocodeLocation(query: string) {
  return useQuery({
    queryKey: ["/api/location/geocode", query],
    enabled: query.length > 2,
  });
}
