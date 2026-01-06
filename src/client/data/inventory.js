import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/oFetch";

export const fetchInventorySummery = (options) => {
  return useQuery({
    queryKey: ["inventory", "summary", options],
    queryFn: () =>
      oFetch(`inventory/summary`, { query: options }).then((res) => res),
    placeholderData: keepPreviousData,
  });
};

export const fetchInventoryEntries = (options) => {
  return useQuery({
    queryKey: ["inventory", options],
    queryFn: () =>
      oFetch(`inventory`, { query: options }).then((res) => res.data),
    placeholderData: keepPreviousData,
  });
};
