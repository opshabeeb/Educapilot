import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/ofetch";

const fetchProductOptions = (options) => ({
  queryFn: () => oFetch("product/", { query: options }).then((res) => res),
  queryKey: ["product", options],
  placeholderData: keepPreviousData,
});

export const fetchProducts = (options) => {
  return useQuery(fetchProductOptions(options));
};

export const fetchProductBySlug = (slug) => {
  return useQuery({
    queryFn: () => oFetch(`product/slug/${slug}`).then((res) => res.data),
    queryKey: ["product", "slug", slug],
    placeholderData: keepPreviousData,
    enabled: !!slug,
  });
};

export const fetchProductById = (id) => {
  return useQuery({
    queryFn: () => oFetch(`product/${id}`).then((res) => res.data),
    queryKey: ["product", "id"],
    placeholderData: keepPreviousData,
    enabled: !!id,
  });
};
