import { useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/ofetch";

export const useFetchAddressWithUserId = (id) => {
  return useQuery({
    queryKey: ["address", id],
    queryFn: () => oFetch(`address/user/${id}`).then((res) => res.data),
    keepPreviousData: true,
    enabled: !!id,
  });
};
