import { keepPreviousData, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { oFetch } from "@/lib/ofetch";

const fetchCategoryOptions = (options) => ({
  queryFn: () =>
    oFetch("/api/category/", { query: options }).then((res) => res),
  queryKey: ["category", options],
  placeholderData: keepPreviousData,
});

//actual fetch
export const fetchCategories = (options) =>
  useQuery(fetchCategoryOptions(options));

const fetchById = (id) => ({
  queryFn: () => oFetch(`/api/category/${id}`).then((res) => res.data),
  queryKey: ["category", id],
  enabled: !!id,
});

export const fetchCategoriesById = (id) => useQuery(fetchById(id));

export const fetchSubCategories = (id) => {
  return useQuery({
    queryKey: ["category", "sub", id],
    queryFn: () => oFetch(`/category/${id}/children`).then((res) => res.data),
    enabled: !!id,
  });
};
