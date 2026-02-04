import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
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

function TagForm({ tag, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);

  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: "",
      description: "",
      isActive: true,
    },
  });

  const resetForm = () => {
    form.reset({
      name: "",
      description: "",
      isActive: true,
    });
  };

  useEffect(() => {
    if (open && tag) {
      form.reset({
        name: tag.name || "",
        description: tag.description || "",
        isActive: tag.isActive !== undefined ? tag.isActive : true,
      });
    }
  }, [open, tag, form]);

  const onSubmit = async (values) => {
    try {
      mutation.mutate(values);
    } catch (error) {
      console.error(error);
    }
  };

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!tag;
      const url = isEditing ? `/tag/${tag._id}` : "/tag";
      const method = isEditing ? "PUT" : "POST";

      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "tag-action",
      });

      return oFetch(url, { method, body: data });
    },
    onSuccess: () => {
      toast.success(tag ? "Tag updated" : "Tag created", {
        id: "tag-action",
      });
      setOpen(false);
      resetForm();
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["tags"] });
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
        id: "tag-action",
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
        {trigger || <Button>{tag ? "Edit Tag" : "Add Tag"}</Button>}
      </DialogTrigger>

      <DialogContent className="sm:max-w-2xl max-h-[95vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{tag ? "Edit Tag" : "Add New Tag"}</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <div className="space-y-6">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              rules={{ required: "Tag name is required" }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tag Name</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Electronics, Fashion"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Brief description of the tag"
                      rows={4}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    Optional: Add a description to help identify this tag
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Is Active */}
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Active Status</FormLabel>
                    <FormDescription>
                      Enable this tag to make it available for use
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
              <Button type="button" onClick={form.handleSubmit(onSubmit)}>
                {tag ? "Update Tag" : "Create Tag"}
              </Button>
            </div>
          </div>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

export default TagForm;
