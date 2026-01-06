import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "@/lib/ofetch";
import { Plus, Pencil, Trash2, MapPin, Phone, Mail } from "lucide-react";

// Warehouse Form Component
function WarehouseForm({ warehouse, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      addressLine1: "",
      addressLine2: "",
      street: "",
      city: "",
      state: "",
      country: "",
      zipCode: "",
      isActive: true,
    },
  });

  const resetForm = () => {
    form.reset({
      name: "",
      contactName: "",
      contactPhone: "",
      contactEmail: "",
      addressLine1: "",
      addressLine2: "",
      street: "",
      city: "",
      state: "",
      country: "",
      zipCode: "",
      isActive: true,
    });
  };

  useEffect(() => {
    if (!open) return;

    if (warehouse) {
      form.reset({
        name: warehouse.name || "",
        contactName: warehouse.contact?.name || "",
        contactPhone: warehouse.contact?.phone || "",
        contactEmail: warehouse.contact?.email || "",
        addressLine1: warehouse.address.addressLine1 || "",
        addressLine2: warehouse.address.addressLine2 || "",
        street: warehouse.address?.street || "",
        city: warehouse.address?.city || "",
        state: warehouse.address?.state || "",
        country: warehouse.address?.country || "",
        zipCode: warehouse.address?.zipCode || "",
        isActive: warehouse.isActive ?? true,
      });
    } else {
      resetForm();
    }
  }, [open, warehouse]);

  const onSubmit = (values) => {
    const payload = {
      name: values.name,
      contact: {
        name: values.contactName,
        phone: values.contactPhone,
        email: values.contactEmail,
      },
      address: {
        addressLine1: values.addressLine1,
        addressLine2: values.addressLine2,
        street: values.street,
        city: values.city,
        state: values.state,
        country: values.country,
        zipCode: values.zipCode,
      },
      isActive: values.isActive,
    };

    mutation.mutate(payload);
  };

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!warehouse;
      const url = isEditing ? `/warehouse/${warehouse._id}` : "/warehouse";
      const method = isEditing ? "PUT" : "POST";

      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "warehouse-action",
      });

      return oFetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast.success(warehouse ? "Warehouse updated" : "Warehouse created", {
        id: "warehouse-action",
      });
      setOpen(false);
      resetForm();
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["warehouse"] });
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

      toast.error("Action failed", {
        id: "warehouse-action",
        description,
      });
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
            <Plus className="w-4 h-4 mr-2" />
            {warehouse ? "Edit Warehouse" : "Add Warehouse"}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {warehouse ? "Edit Warehouse" : "Add New Warehouse"}
          </DialogTitle>
          <DialogDescription>
            {warehouse
              ? "Update warehouse details below."
              : "Create a new warehouse location."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <div className="space-y-6">
            {/* Warehouse Name */}
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Warehouse name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Warehouse Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Main Warehouse" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Contact Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="contactName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 234 567 8900" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="warehouse@example.com"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Address Information
              </h3>

              <FormField
                control={form.control}
                name="addressLine1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address Line</FormLabel>
                    <FormControl>
                      <Input placeholder="Warehouse St" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="addressLine2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address Line</FormLabel>
                    <FormControl>
                      <Input placeholder="Warehouse St" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="street"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Warehouse St" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="New York" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State/Province</FormLabel>
                      <FormControl>
                        <Input placeholder="NY" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="United States" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="zipCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ZIP/Postal Code</FormLabel>
                      <FormControl>
                        <Input placeholder="10001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Active Switch */}
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Active Status</FormLabel>
                    <FormDescription>
                      Toggle warehouse availability
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={form.handleSubmit(onSubmit)}
                disabled={mutation.isPending}
              >
                {mutation.isPending
                  ? "Saving..."
                  : warehouse
                  ? "Update"
                  : "Create"}
              </Button>
            </DialogFooter>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default WarehouseForm;
