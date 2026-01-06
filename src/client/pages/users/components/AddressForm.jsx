import React, { useEffect, useState } from "react";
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
import { Checkbox } from "@/components/ui/checkbox";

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

function AddressForm({ userId, address, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      userId,
      fullName: "",
      phone: "",
      addressLine1:"",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "USA",
      addressType: "home",
      isDefault: false,
    },
  });

  const resetForm = () => {
    form.reset({
      userId,
      fullName: "",
      phone: "",
      addressLine1: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      country: "USA",
      addressType: "home",
      isDefault: false,
    });
  };

  useEffect(() => {
    if (open && address) {
      form.reset({
        userId,
        fullName: address.fullName || "",
        phone: address.phone || "",
        addressLine1: address.addressLine1 || "",
        street: address.street || "",
        city: address.city || "",
        state: address.state || "",
        zipCode: address.zipCode || "",
        country: address.country || "USA",
        addressType: address.addressType || "home",
        isDefault: address.isDefault || false,
      });
    }
  }, [open, address, form]);

  const onSubmit = async (values) => {
    try {
      mutation.mutate(values);

      onSuccess?.();
      setOpen(false);
      resetForm();
    } catch (error) {
      console.error(error);
    }
  };

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!address;
      const url = isEditing ? `/address/${address._id}` : "/address/admin";
      const method = isEditing ? "PUT" : "POST";

      // Show loading toast
      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "address-action",
      });

      return oFetch(url, { method, body: data });
    },
    onSuccess: () => {
      toast.success(address ? "Address updated" : "Address created", {
        id: "address-action",
      });
      setOpen(false);
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["address"] });
    },
    onError: (err) => {
      console.error("Mutation error:", err);

      let description = "Something went wrong. Please try again.";

      // oFetch error response may have JSON in err.response or directly in err
      const data = err?.response?.data || err?.data || err;

      // If validation errors array exists
      if (data?.errors && Array.isArray(data.errors)) {
        description = data.errors
          .map((e) => `${e.path}: ${e.message}`)
          .join("\n");
      }
      // If single message exists
      else if (data?.message) {
        description = data.message;
      }

      toast.error("Action failed", {
        id: "address-action",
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
        {trigger || <Button>{address ? "Edit Address" : "Add Address"}</Button>}
      </DialogTrigger>

      <DialogContent className="sm:max-w-3xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{address ? "Edit Address" : "Add Address"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Full Name */}
            <FormField
              control={form.control}
              name="fullName"
              rules={{ required: "Full name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter full name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Phone */}
            <FormField
              control={form.control}
              name="phone"
              rules={{ required: "Phone number is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter phone number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Street */}
            <FormField
              control={form.control}
              name="addressLine1"
              rules={{ required: "Street address is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>AddressLine 1</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Street */}
            <FormField
              control={form.control}
              name="street"
              rules={{ required: "Street address is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Street Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter street address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* City and State */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="city"
                rules={{ required: "City is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter city" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="state"
                rules={{ required: "State is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>State</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter state" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Zip Code and Country */}
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="zipCode"
                rules={{ required: "Zip code is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Zip Code</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter zip code" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter country" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Address Type */}
            <FormField
              control={form.control}
              name="addressType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address Type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select address type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="home">Home</SelectItem>
                      <SelectItem value="shipping">Shipping</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Is Default */}
            <FormField
              control={form.control}
              name="isDefault"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Set as default address</FormLabel>
                    <FormDescription>
                      This will be used as your default shipping address
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">{address ? "Update" : "Create"}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default AddressForm;
