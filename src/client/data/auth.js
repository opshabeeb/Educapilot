import { useQuery } from "@tanstack/react-query";
import { oFetch } from "@/lib/oFetch";

export const checkAuth = () =>
  useQuery({
    queryFn: () => oFetch("admin/auth"),
    queryKey: ["auth"],
    refetchInterval: 999999,
  });
