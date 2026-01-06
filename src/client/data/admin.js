import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "../lib/ofetch";

export const fetchAllAdmins = (options) => {
  return useQuery({
    queryKey: ["admins", options],
    queryFn: () => oFetch("admin/", { query: options }).then((res) => res),
    placeholderData: keepPreviousData,
  });
};
