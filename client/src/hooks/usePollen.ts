import { useQuery } from "@tanstack/react-query";
import type { PollenReading } from "@shared/schema";

export function useCurrentPollen(lat?: number, lng?: number) {
  return useQuery<PollenReading>({
    queryKey: ["/api/pollen/current", lat, lng],
    enabled: !!lat && !!lng,
    staleTime: 60 * 60 * 1000, // 1 hour
  });
}
