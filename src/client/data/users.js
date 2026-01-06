import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/ofetch";

export const useFetchUsers = (options) => {
  return useQuery({
    queryKey: ["users", options],
    queryFn: () => oFetch("auth", { query: options }).then((res) => res),
    keepPreviousData: true,
    placeholderData: keepPreviousData,
  });
};

export const fetchUserbyId = (id) => {
  return useQuery({
    queryKey: ["users", id],
    queryFn: () => oFetch(`auth/${id}`).then((res) => res.data),
    keepPreviousData: true,
    enabled: !!id,
  });
};
