import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/oFetch";

export const fetchVarientsByProduct = (options) => {
  return useQuery({
    queryKey: ["varient", options],
    queryFn: () =>
      oFetch("varient", { query: options }).then((res) => res.data),
    placeholderData: keepPreviousData,
    enabled: !!options,
  });
};

//get varients with a varient id

export const fetchVarientsWithVarient = (id) => {
  return useQuery({
    queryKey: ["varient", "with", "varient"],
    queryFn: () => oFetch(`varient/variant/${id}`).then((res) => res),
    placeholderData: keepPreviousData,
    enabled: !!id,
  });
};
