import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/ofetch";

const Warehouses = () => ({
  queryFn: () =>
    oFetch("/warehouse/").then((res) => res.data),
  queryKey: ["warehouse"],
  placeholderData: keepPreviousData,
});

export const fetchWarehouses = () => {
  return useQuery(Warehouses());
};