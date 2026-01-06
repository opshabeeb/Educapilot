"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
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
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { oFetch } from "@/lib/ofetch";

export function CategoryFormDialog({
  category,
  categories = [],
  trigger,
  onSuccess,
  defaultParent,
}) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: "",
      // level: 1,
      parent: defaultParent || "none",
      isActive: true,
    },
  });

  console.log("category", category);
  // Sync form when dialog opens or category changes
  useEffect(() => {
    if (open) {
      form.reset({
        name: category?.name || "",
        // level: category?.level || 1,
        parent:
          category?.parent?._id || category?.parent || defaultParent || "none",
        isActive: category?.isActive ?? true,
      });
    }
  }, [category, open, form]);

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!category;
      const url = isEditing ? `/category/${category._id}` : "/category";
      const method = isEditing ? "PUT" : "POST";

      // Show loading toast
      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "category-action",
      });

      const payload = {
        ...data,
        name: data.name.trim(),
        parent: data.parent === "none" ? null : data.parent,
      };

      return oFetch(url, { method, body: payload });
    },
    onSuccess: () => {
      toast.success(category ? "Category updated" : "Category created", {
        id: "category-action",
      });
      setOpen(false);
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["category"] });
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
        id: "category-action",
        description,
      });
    },
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || <Button>{category ? "Edit" : "Add "}</Button>}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <DialogHeader>
              <DialogTitle>
                {category ? "Edit Category" : "Add New Category"}
              </DialogTitle>
              <DialogDescription>
                {category
                  ? "Update the category details below."
                  : "Create a new category for your store."}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              {/* Name Field */}
              <FormField
                control={form.control}
                name="name"
                rules={{ required: "Category name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="spicess..." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Level Field
              <FormField
                control={form.control}
                name="level"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Level</FormLabel>
                    <FormControl>
                      <Input type="number" min="1" {...field} />
                    </FormControl>
                    <FormDescription>
                      Hierarchy level (1 for top level)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}

              {/* Parent Category Field */}
              <FormField
                control={form.control}
                name="parent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent Category</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a parent" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="none">None (Top Level)</SelectItem>
                        {categories
                          ?.filter((cat) => cat._id !== category?._id)
                          .map((cat) => (
                            <SelectItem key={cat._id} value={cat._id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status Toggle */}
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <FormDescription>
                        Enable or disable visibility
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
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending
                  ? "Saving..."
                  : category
                  ? "Update"
                  : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
