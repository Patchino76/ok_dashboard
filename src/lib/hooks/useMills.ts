import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api/api-client";

export interface MillInfoProps {
  title: string;
  state: boolean;
  shift1?: number;
  shift2?: number;
  shift3?: number;
  total?: number;
  ore: number;
}

export interface TrendDataPoint {
  timestamp: string;
  value: number;
}

export interface MillsByParameter {
  mill: string;
  value: number;
}

/**
 * Hook to fetch information for a specific mill
 */
export function useMills(mill: string, refreshInterval: number = 20) {
  return useQuery<MillInfoProps>({
    queryKey: ["ore-by-mill-totals", mill],
    queryFn: async () => {
      const response = await apiClient.get<MillInfoProps>(
        `/mills/ore-by-mill`,
        {
          params: { mill },
        }
      );
      return response.data;
    },
    staleTime: 0,
    refetchInterval: refreshInterval * 1000,
    networkMode: "always",
  });
}

/**
 * Hook to fetch trend data for a specific mill and tag
 */
export function useMillsTrendByTag(
  mill: string,
  tag: string,
  trendPoints: number = 500,
  refreshInterval: number = 20,
  hours?: number
) {
  return useQuery<TrendDataPoint[]>({
    queryKey: ["mills-trend-by-tag", mill, tag, trendPoints, hours],
    queryFn: async () => {
      const response = await apiClient.get<TrendDataPoint[]>(
        `/mills/trend-by-tag`,
        {
          params: { mill, tag, trendPoints, ...(hours ? { hours } : {}) },
        }
      );
      return response.data;
    },
    staleTime: 0,
    refetchInterval: refreshInterval * 1000,
    networkMode: "always",
    retry: 2,
  });
}

/**
 * Hook to fetch mills data by parameter (e.g., 'ore', 'total')
 */
export function useMillsByParameter(
  parameter: string,
  date: string,
  refreshInterval: number = 20
) {
  return useQuery<MillsByParameter[]>({
    queryKey: ["mills-by-parameter", parameter, date],
    queryFn: async () => {
      const response = await apiClient.get<MillsByParameter[]>(
        `/mills/by-parameter`,
        {
          params: {
            parameter,
            date
          }
        }
      );
      return response.data;
    },
    staleTime: 0,
    refetchInterval: refreshInterval * 1000,
    networkMode: "always",
    retry: 2,
  });
}
