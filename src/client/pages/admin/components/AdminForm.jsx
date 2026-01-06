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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "@/lib/ofetch";
import {
  Plus,
  MoreVertical,
  Edit,
  Trash2,
  Search,
  Badge,
  UserCog,
  Shield,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

// Admin Form Component
function AdminForm({ admin, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      username: "",
      password: "",
      role: "unapproved",
      status: "active",
    },
  });

  const resetForm = () => {
    form.reset({
      username: "",
      password: "",
      role: "unapproved",
      status: "active",
    });
  };

  useEffect(() => {
    if (open && admin) {
      form.reset({
        username: admin.username || "",
        password: "", // Don't populate password for security
        role: admin.role || "unapproved",
        status: admin.status || "active",
      });
    } else if (open && !admin) {
      resetForm();
    }
  }, [open, admin]);

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!admin;
      const url = isEditing ? `/api/admin/${admin._id}` : "/api/admin/register";
      const method = isEditing ? "PUT" : "POST";

      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "admin-action",
      });

      // Don't send empty password on edit
      const payload = { ...data };
      if (isEditing && !payload.password) {
        delete payload.password;
      }

      return oFetch(url, { method, body: payload });
    },
    onSuccess: () => {
      toast.success(admin ? "Admin updated" : "Admin created", {
        id: "admin-action",
      });
      setOpen(false);
      resetForm();
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: (err) => {
      const data = err?.response?.data || err?.data || err;
      let description = "Something went wrong. Please try again.";

      if (data?.errors && Array.isArray(data.errors)) {
        description = data.errors
          .map((e) => `${e.path}: ${e.message}`)
          .join("\n");
      } else if (data?.message) {
        description = data.message;
      }

      toast.error("Action failed", {
        id: "admin-action",
        description,
      });
    },
  });

  const onSubmit = (e) => {
    e.preventDefault();
    form.handleSubmit((values) => {
      mutation.mutate(values);
    })(e);
  };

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
            {admin ? "Edit Admin" : "Add Admin"}
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserCog className="w-5 h-5" />
            {admin ? "Edit Admin" : "Add New Admin"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <div className="space-y-4">
            {/* Username */}
            <FormField
              control={form.control}
              name="username"
              rules={{
                required: "Username is required",
                minLength: {
                  value: 3,
                  message: "Username must be at least 3 characters",
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter username"
                      {...field}
                      disabled={!!admin}
                    />
                  </FormControl>
                  {admin && (
                    <FormDescription className="text-xs">
                      Username cannot be changed
                    </FormDescription>
                  )}
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Password */}
            <FormField
              control={form.control}
              name="password"
              rules={{
                required: !admin ? "Password is required" : false,
                minLength: {
                  value: 6,
                  message: "Password must be at least 6 characters",
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Password {admin && "(Leave blank to keep current)"}
                  </FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder={
                        admin ? "Enter new password" : "Enter password"
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Role */}
            <FormField
              control={form.control}
              name="role"
              rules={{ required: "Role is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="unapproved">Unapproved</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                      <SelectItem value="stockist">Stockist</SelectItem>
                      <SelectItem value="manager">Manager</SelectItem>
                      <SelectItem value="support">Support</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-xs">
                    Determines access level and permissions
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Status */}
            <FormField
              control={form.control}
              name="status"
              rules={{ required: "Status is required" }}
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
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="suspended">Suspended</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button onClick={onSubmit} disabled={mutation.isPending}>
                {mutation.isPending ? "Saving..." : admin ? "Update" : "Create"}
              </Button>
            </div>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default AdminForm;
