import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "../lib/ofetch";

export const fetchAllTags = (options) => {
  return useQuery({
    queryKey: ["tags", options],
    queryFn: () => oFetch("tag", { query: options }).then((res) => res),
    placeholderData: keepPreviousData,
  });
};
