import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { oFetch } from "../lib/ofetch";

export const fetchAllOrders = (options) => {
  return useQuery({
    queryKey: ["orders", options],
    queryFn: () => oFetch("order", { query: options }).then((res) => res),
    placeholderData:keepPreviousData
  });
};


export const fetchOrderById=(id)=>{
    return useQuery({
        queryKey:["orders",id],
        queryFn:()=>oFetch(`order/${id}`).then((res)=>res.data),
        placeholderData:keepPreviousData,
        enabled:!!id
    })
}

export const fetchOrdersByCustomer = (customerId) => {
  return useQuery({
    queryKey: ["orders", "customer", customerId],
    queryFn: () =>
      oFetch(`/order/customer/${customerId}`).then((res) => res),
    enabled: !!customerId,
  });
};
