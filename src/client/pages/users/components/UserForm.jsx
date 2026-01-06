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

import {
  Form,
  FormControl,
  FormField,
  FormDescription,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "../../../lib/ofetch";

function UserForm({ user, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      status: "active",
    },
  });

  const resetForm = () => {
    form.reset({
      name: "",
      email: "",
      password: "",
      status: "active",
    });
  };

  useEffect(() => {
    if (open && user) {
      form.reset({
        name: user.name || "",
        email: user.email || "",
        password: "",
        status: user.status || "active",
      });
    }
  }, [open, user, form]);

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
      const isEditing = !!user;
      const url = isEditing ? `/auth/${user._id}` : "/auth/signup";
      const method = isEditing ? "PUT" : "POST";

      // Show loading toast
      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "User-action",
      });

      return oFetch(url, { method, body: data });
    },
    onSuccess: () => {
      toast.success(user ? "User updated" : "User created", {
        id: "User-action",
      });
      setOpen(false);
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["users"] });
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
        id: "User-action",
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
        {trigger || <Button>{user ? "Edit User" : "Add User"}</Button>}
      </DialogTrigger>

      <DialogContent className="sm:max-w-3xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{user ? "Edit User" : "Add User"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              rules={{ required: "Email is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="Enter email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password */}
            <FormField
              control={form.control}
              name="password"
              rules={
                user
                  ? {} // NOT required when editing
                  : { required: "Password is required" }
              }
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder={
                        user
                          ? "Enter new password (optional)"
                          : "Enter password"
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Leave blank if you don't want to change the password
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="restricted">restricted</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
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
              <Button type="submit">{user ? "Update" : "Create"}</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default UserForm;
