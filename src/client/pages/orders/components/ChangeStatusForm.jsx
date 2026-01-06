import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "../../../lib/ofetch";
import { AlertCircle, Package, Truck, CheckCircle2 } from "lucide-react";

const STATUS_CONFIG = {
  PENDING: {
    label: "Pending",
    color: "text-yellow-600 bg-yellow-50",
    icon: AlertCircle,
  },
  CONFIRMED: {
    label: "Confirmed",
    color: "text-blue-600 bg-blue-50",
    icon: CheckCircle2,
  },
  PROCESSING: {
    label: "Processing",
    color: "text-purple-600 bg-purple-50",
    icon: Package,
  },
  PACKED: {
    label: "Packed",
    color: "text-indigo-600 bg-indigo-50",
    icon: Package,
  },
  SHIPPED: {
    label: "Shipped",
    color: "text-cyan-600 bg-cyan-50",
    icon: Truck,
  },
  OUT_FOR_DELIVERY: {
    label: "Out for Delivery",
    color: "text-orange-600 bg-orange-50",
    icon: Truck,
  },
  DELIVERED: {
    label: "Delivered",
    color: "text-green-600 bg-green-50",
    icon: CheckCircle2,
  },
  CANCELLED: {
    label: "Cancelled",
    color: "text-red-600 bg-red-50",
    icon: AlertCircle,
  },
  RETURNED: {
    label: "Returned",
    color: "text-gray-600 bg-gray-50",
    icon: Package,
  },
  REFUNDED: {
    label: "Refunded",
    color: "text-gray-600 bg-gray-50",
    icon: CheckCircle2,
  },
};

const VALID_TRANSITIONS = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["PACKED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED"],
  OUT_FOR_DELIVERY: ["DELIVERED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  REFUNDED: [],
  RETURNED: ["REFUNDED"],
};

function ChangeStatusForm({ order, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
//   const [showShippingFields, setShowShippingFields] = useState(false);

  const form = useForm({
    defaultValues: {
      status: "",
      notes: "",
      trackingNumber: "",
      carrier: "",
      estimatedDeliveryDate: "",
    },
  });

  const selectedStatus = form.watch("status");
  const showShippingFields=selectedStatus==="SHIPPED"

//   useEffect(() => {
//     if (selectedStatus === "SHIPPED") {
//       setShowShippingFields(true);
//     }
//   }, [selectedStatus]);

  const resetForm = () => {
    form.reset({
      status: "",
      notes: "",
      trackingNumber: "",
      carrier: "",
      estimatedDeliveryDate: "",
    });
  };

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

//   useEffect(() => {
//     if (selectedStatus === "SHIPPED") {
//       setShowShippingFields(true);
//     }
//   }, [selectedStatus]);

  const mutation = useMutation({
    mutationFn: (data) => {
      toast.loading("Updating order status...", { id: "status-update" });
      return oFetch(`order/${order._id}/status`, {
        method: "PUT",
        body: data,
      });
    },
    onSuccess: () => {
      toast.success("Order status updated successfully", {
        id: "status-update",
      });
      setOpen(false);
      resetForm();
      onSuccess?.();
    },
    onError: (err) => {
      console.error("Status update error:", err);
      const data = err?.response?.data || err?.data || err;
      const description = data?.message || "Failed to update order status";

      toast.error("Update failed", {
        id: "status-update",
        description,
      });
    },
  });

  const onSubmit = async (values) => {
    try {
      mutation.mutate(values);
    } catch (error) {
      console.error(error);
    }
  };

  const availableStatuses = VALID_TRANSITIONS[order?.orderStatus] || [];
  const currentStatus = STATUS_CONFIG[order?.orderStatus];
  const CurrentIcon = currentStatus?.icon;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            Change Status
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl overflow-y-auto max-h-[95vh]">
        <DialogHeader>
          <DialogTitle>Update Order Status</DialogTitle>
        </DialogHeader>

        {/* Current Status Display */}
        <div className="mb-6 p-4 rounded-lg border bg-gray-50">
          <p className="text-sm text-gray-600 mb-2">Current Status</p>
          <div className="flex items-center gap-2">
            {CurrentIcon && <CurrentIcon className="h-5 w-5" />}
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${currentStatus?.color}`}
            >
              {currentStatus?.label}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Order #{order?.orderNumber}
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Status Selection */}
            <FormField
              control={form.control}
              name="status"
              rules={{ required: "Please select a new status" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select new status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableStatuses.length > 0 ? (
                        availableStatuses.map((status) => {
                          const config = STATUS_CONFIG[status];
                          const Icon = config.icon;
                          return (
                            <SelectItem key={status} value={status}>
                              <div className="flex items-center gap-2">
                                <Icon className="h-4 w-4" />
                                <span>{config.label}</span>
                              </div>
                            </SelectItem>
                          );
                        })
                      ) : (
                        <SelectItem value="none" disabled>
                          No transitions available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {availableStatuses.length === 0
                      ? "This order cannot be transitioned to another status"
                      : "Select the next status for this order"}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Shipping Fields - Only show when status is SHIPPED */}
            {showShippingFields && (
              <div className="space-y-4 p-4 border rounded-lg bg-blue-50/50">
                <h3 className="text-sm font-semibold text-blue-900 flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  Shipping Information
                </h3>

                <FormField
                  control={form.control}
                  name="trackingNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tracking Number</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., 1234567890" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="carrier"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Carrier</FormLabel>
                      <Select
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select carrier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Delhivery">Delhivery</SelectItem>
                          <SelectItem value="BlueDart">BlueDart</SelectItem>
                          <SelectItem value="DTDC">DTDC</SelectItem>
                          <SelectItem value="FedEx">FedEx</SelectItem>
                          <SelectItem value="Ekart">Ekart</SelectItem>
                          <SelectItem value="India Post">India Post</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="estimatedDeliveryDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Delivery Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Notes */}
            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Notes{" "}
                    {selectedStatus === "CANCELLED" && (
                      <span className="text-red-500">*</span>
                    )}
                  </FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={
                        selectedStatus === "CANCELLED"
                          ? "Please provide reason for cancellation..."
                          : "Add any additional notes (optional)..."
                      }
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  {selectedStatus === "CANCELLED" && (
                    <FormDescription className="text-red-600">
                      Cancellation reason is required
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={mutation.isPending || availableStatuses.length === 0}
              >
                {mutation.isPending ? "Updating..." : "Update Status"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default ChangeStatusForm;
