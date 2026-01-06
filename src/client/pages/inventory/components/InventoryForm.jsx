import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "@/lib/ofetch";
import { Package } from "lucide-react";
import { fetchVarientsByProduct } from "../../../data/varients";

function InventoryForm({ product, variant, trigger, onSuccess, warehouses }) {
  const [open, setOpen] = useState(false);
  const [operationType, setOperationType] = useState("stock_in");
  const queryClient = useQueryClient();
  const { data: variants } = fetchVarientsByProduct({ product: product?._id });

  const inventoryTypeOptions = {
    stock_in: [
      { value: "purchase", label: "Purchase" },
      { value: "return", label: "Return" },
      { value: "initial_stock", label: "Initial Stock" },
    ],
    stock_out: [
      { value: "sale", label: "Sale" },
      { value: "damaged", label: "Damaged" },
    ],
    adjustment: [{ value: "adjustment", label: "Adjustment" }],
  };

  const form = useForm({
    defaultValues: {
      variant: "",
      warehouse: "",
      operationType: "stock_in",
      inventoryType: "purchase",
      quantity: 0,
      notes: "",
    },
  });

  const resetForm = () => {
    form.reset({
      variant: "",
      warehouse: "",
      operationType: "stock_in",
      inventoryType: "purchase",
      quantity: 0,
      notes: "",
    });
  };

  useEffect(() => {
    if (!open) return;

    if (variant) {
      form.reset({
        variant: variant._id,
        warehouse: "",
        operationType: "stock_in",
        inventoryType: "purchase",
        quantity: 0,
        notes: "",
      });
    } else {
      resetForm();
    }
  }, [open, variant]);

  const handleSubmit = (e) => {
    e.preventDefault();
    form.handleSubmit(onSubmit)(e);
  };

  const onSubmit = (values) => {
    const payload = {
      variantId: values.variant,
      warehouseId: values.warehouse,
      type: values.inventoryType.toUpperCase(),
      operation:
        values.operationType === "stock_in"
          ? "IN"
          : values.operationType === "stock_out"
          ? "OUT"
          : "IN",
      quantity: Number(values.quantity),
      notes: values.notes || "",
    };

    mutation.mutate(payload);
  };

  const mutation = useMutation({
    mutationFn: (data) => {
      toast.loading("Updating stock...", { id: "inventory-action" });
      return oFetch("/inventory", { method: "POST", body: data });
    },
    onSuccess: () => {
      toast.success("Stock updated successfully", { id: "inventory-action" });
      setOpen(false);
      resetForm();
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["product"] });
    },
    onError: (err) => {
      console.error("Mutation error:", err);
      let description = "Something went wrong. Please try again.";
      const data = err?.response?.data || err?.data || err;
      if (data?.errors && Array.isArray(data.errors)) {
        description = data.errors
          .map((e) => `${e.path}: ${e.message}`)
          .join("\n");
      } else if (data?.message) {
        description = data.message;
      }
      toast.error("Update failed", { id: "inventory-action", description });
    },
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        setOpen(val);
        if (!val) resetForm();
      }}
    >
      <DialogTrigger asChild>
        {trigger || (
          <Button>
            <Package className="w-4 h-4 mr-2" />
            Update Stock
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md max-h-[95vh]  overflow-y-auto">
        <Form {...form}>
          <div className="space-y-5">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Package className="w-5 h-5" />
                Update Stock
              </DialogTitle>
              {product && (
                <div className="pt-2">
                  <p className="font-semibold text-base">{product.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Master SKU: {product.sku || "N/A"}
                  </p>
                </div>
              )}
            </DialogHeader>

            <div className="space-y-4 py-2">
              {/* Product Variant */}
              <FormField
                control={form.control}
                name="variant"
                rules={{ required: "Please select a product variant" }}
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Product Variant</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      className="w-full"
                    >
                      <FormControl className="w-full">
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a product variant" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="w-full">
                        {variants?.map((v) => (
                          <SelectItem key={v._id} value={v._id}>
                            {v.sku || `Variant ${v._id}`}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Warehouse */}
              <FormField
                control={form.control}
                name="warehouse"
                rules={{ required: "Please select a warehouse" }}
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Warehouse</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      className="w-full"
                    >
                      <FormControl className="w-full">
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select a warehouse" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="w-full">
                        {warehouses?.map((w) => (
                          <SelectItem key={w._id} value={w._id}>
                            {w.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Operation Type */}
              <FormField
                control={form.control}
                name="operationType"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Operation Type</FormLabel>
                    <FormControl className="w-full">
                      <RadioGroup
                        value={field.value}
                        onValueChange={(val) => {
                          field.onChange(val);
                          setOperationType(val);
                        }}
                        className="w-full space-y-2"
                      >
                        <div className="flex items-center space-x-2 w-full">
                          <RadioGroupItem value="stock_in" id="stock_in" />
                          <label
                            htmlFor="stock_in"
                            className="text-sm font-medium leading-none cursor-pointer flex items-center gap-1"
                          >
                            <span className="text-green-600">+</span>
                            Stock In
                          </label>
                        </div>
                        <div className="flex items-center space-x-2 w-full">
                          <RadioGroupItem value="stock_out" id="stock_out" />
                          <label
                            htmlFor="stock_out"
                            className="text-sm font-medium leading-none cursor-pointer flex items-center gap-1"
                          >
                            <span className="text-red-600">−</span>
                            Stock Out
                          </label>
                        </div>
                        <div className="flex items-center space-x-2 w-full">
                          <RadioGroupItem value="adjustment" id="adjustment" />
                          <label
                            htmlFor="adjustment"
                            className="text-sm font-medium leading-none cursor-pointer flex items-center gap-1"
                          >
                            <span className="text-blue-600">✎</span>
                            Adjustment
                          </label>
                        </div>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Inventory Type */}
              <FormField
                control={form.control}
                name="inventoryType"
                rules={{ required: "Please select inventory type" }}
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Inventory Type</FormLabel>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      className="w-full"
                    >
                      <FormControl className="w-full">
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="w-full">
                        {inventoryTypeOptions[operationType]?.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quantity */}
              <FormField
                control={form.control}
                name="quantity"
                rules={{
                  required: "Quantity is required",
                  min: { value: 1, message: "Quantity must be at least 1" },
                }}
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Quantity</FormLabel>
                    <FormControl className="w-full">
                      <Input
                        type="number"
                        min="0"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.valueAsNumber)}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl className="w-full">
                      <Textarea
                        placeholder="Add any additional notes..."
                        className="w-full resize-none"
                        rows={3}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="w-full"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={mutation.isPending}
                className="w-full"
              >
                {mutation.isPending ? "Updating..." : "Update Stock"}
              </Button>
            </DialogFooter>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default InventoryForm;
