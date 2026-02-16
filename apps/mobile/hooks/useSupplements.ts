import { useQuery } from "@tanstack/react-query";
import { fetchSupplements, fetchSupplement, searchSupplements } from "../lib/api";

export function useSupplements() {
  return useQuery({
    queryKey: ["supplements"],
    queryFn: fetchSupplements,
  });
}

export function useSupplement(id: string) {
  return useQuery({
    queryKey: ["supplement", id],
    queryFn: () => fetchSupplement(id),
    enabled: !!id,
  });
}

export function useSearchSupplements(query: string) {
  return useQuery({
    queryKey: ["supplements", "search", query],
    queryFn: () => searchSupplements(query),
    enabled: query.length >= 2,
  });
}
