import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { AqiService } from "@/lib/aqiService";
import type { AqiReading, AqiForecast } from "@shared/schema";

export interface AqiQueryResult<T> {
  data: T | undefined;
  isLoading: boolean;
  error: Error | null;
  fromCache?: boolean;
  isOffline?: boolean;
  refetch: () => void;
}

export function useCurrentAqi(lat?: number, lng?: number): AqiQueryResult<AqiReading> {
  const query = useQuery<AqiReading & { fromCache?: boolean; isOffline?: boolean }>({
    queryKey: ["/api/aqi/current", lat, lng],
    queryFn: async () => {
      if (!lat || !lng) throw new Error("Location required");
      
      const result = await AqiService.getCurrentAqi(lat, lng);
      
      return {
        ...result.data,
        fromCache: result.fromCache,
        isOffline: result.isOffline,
      };
    },
    enabled: !!lat && !!lng,
    staleTime: 30 * 60 * 1000, // 30 minutes
    refetchInterval: 30 * 60 * 1000, // Auto-refresh every 30 minutes
    retry: false, // Disable React Query retry since we handle it in AqiService
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    fromCache: query.data?.fromCache,
    isOffline: query.data?.isOffline,
    refetch: query.refetch,
  };
}

export function useAqiForecast(lat?: number, lng?: number): AqiQueryResult<AqiForecast[]> {
  const query = useQuery<(AqiForecast & { fromCache?: boolean; isOffline?: boolean })[]>({
    queryKey: ["/api/aqi/forecast", lat, lng],
    queryFn: async () => {
      if (!lat || !lng) throw new Error("Location required");
      
      const result = await AqiService.getAqiForecast(lat, lng);
      
      return result.data.map((item: any) => ({
        ...item,
        fromCache: result.fromCache,
        isOffline: result.isOffline,
      }));
    },
    enabled: !!lat && !!lng,
    staleTime: 60 * 60 * 1000, // 1 hour
    retry: false, // Disable React Query retry since we handle it in AqiService
  });

  const firstItem = query.data?.[0];

  return {
    data: query.data,
    isLoading: query.isLoading,
    error: query.error,
    fromCache: firstItem?.fromCache,
    isOffline: firstItem?.isOffline,
    refetch: query.refetch,
  };
}

export function useGeocodeLocation(query: string) {
  return useQuery({
    queryKey: ["/api/location/geocode", query],
    enabled: query.length > 2,
  });
}
