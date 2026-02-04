import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "@/lib/ofetch";
import { AlertCircle, Plus, X } from "lucide-react";
import { fetchWarehouses } from "../../../data/warehouse";
import ImageUploadModal from "@/components/ImageUploadModal";

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "2XL", "3XL"];
const COLOR_OPTIONS = [
  "Red",
  "Blue",
  "Green",
  "Yellow",
  "Black",
  "White",
  "Purple",
  "Orange",
  "Pink",
  "Brown",
  "Gray",
];

function VariantForm({ variant, product, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);
  const [imageUploadOpen, setImageUploadOpen] = useState(false);
  const [images, setImages] = useState([]);
  const [variantAttributes, setVariantAttributes] = useState({});

  const queryClient = useQueryClient();
  const { data: warehouses = [] } = fetchWarehouses();

  const form = useForm({
    defaultValues: {
      sku: "",
      price: "",
      selling_price: "",
      attributes: [{ key: "", value: "" }],
      stock: {},
      isActive: true,
    },
  });

  const resetForm = () => {
    form.reset({
      sku: "",
      price: "",
      selling_price: "",
      attributes: [{ key: "", value: "" }],
      stock: {},
      isActive: true,
    });
    setVariantAttributes({});
    setImages([]);
  };

  useEffect(() => {
    if (!open) return;

    if (variant) {
      // Convert stock array to object for easier management
      const stockObject = {};
      variant.stock?.forEach((s) => {
        const warehouseId = s.warehouse?._id || s.warehouse;
        stockObject[warehouseId] = s.stock || 0;
      });

      // Convert attributes array to object
      const attributesObject = {};
      variant.attributes?.forEach((attr) => {
        attributesObject[attr.key] = attr.value;
      });

      form.reset({
        sku: variant.sku || "",
        price: variant.price || "",
        selling_price: variant.selling_price || "",
        stock: stockObject,
        isActive: variant.isActive ?? true,
      });

      // Load existing images
      const formattedImages =
        variant.images?.map((img, index) => ({
          id: `existing-${index}`,
          type: "url",
          url: img,
          preview: img,
          existing: true,
        })) || [];
      setImages(formattedImages);

      setVariantAttributes(attributesObject);
    } else {
      resetForm();
    }
  }, [open, variant]);

  const handleAttributeChange = (key, value) => {
    setVariantAttributes((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleImageSaved = (imageData) => {
    const newImage = {
      id: Date.now(),
      ...imageData,
      preview:
        imageData.type === "url"
          ? imageData.url
          : URL.createObjectURL(imageData.file),
    };

    setImages((prev) => [...prev, newImage]);
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const onSubmit = (values) => {
    // Validate that all applicable variants have values
    const missingAttributes = product.applicable_variants?.filter(
      (variantType) => !variantAttributes[variantType]
    );

    if (missingAttributes && missingAttributes.length > 0) {
      toast.error("Missing required attributes", {
        description: `Please fill in: ${missingAttributes.join(", ")}`,
      });
      return;
    }

    // Convert attributes object to array
    const attributesArray = Object.entries(variantAttributes).map(
      ([key, value]) => ({ key, value })
    );

    // Convert stock object to array and filter out zero/empty values
    const stockArray = Object.entries(values.stock || {})
      .filter(([_, stockValue]) => stockValue > 0)
      .map(([warehouseId, stockValue]) => ({
        warehouse: warehouseId,
        stock: parseInt(stockValue),
      }));

    // Create FormData for handling images
    const formData = new FormData();
    formData.append("product", product._id);
    formData.append("sku", values.sku);
    formData.append("price", parseFloat(values.price));
    formData.append("selling_price", parseFloat(values.selling_price));
    formData.append("isActive", values.isActive);

    // Append attributes
    attributesArray.forEach((attr, index) => {
      formData.append(`attributes[${index}][key]`, attr.key);
      formData.append(`attributes[${index}][value]`, attr.value);
    });

    // Append stock
    stockArray.forEach((stock, index) => {
      formData.append(`stock[${index}][warehouse]`, stock.warehouse);
      formData.append(`stock[${index}][stock]`, stock.stock);
    });

    // Handle images
    const fileImages = images.filter((img) => img.type === "file");
    const urlImages = images.filter((img) => img.type === "url");

    fileImages.forEach((img) => formData.append("images", img.file));
    urlImages.forEach((img) => formData.append("imageUrls[]", img.url));

    mutation.mutate(formData);
  };

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!variant;
      const url = isEditing ? `/varient/${variant._id}` : "/varient";
      const method = isEditing ? "PUT" : "POST";

      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "varient-action",
      });

      return oFetch(url, { method, body: data });
    },
    onSuccess: () => {
      toast.success(variant ? "Variant updated" : "Variant created", {
        id: "varient-action",
      });
      setOpen(false);
      resetForm();
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: ["varient"] });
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
        id: "varient-action",
        description,
      });
    },
  });

  const applicableVariants = product?.applicable_variants || [];

  if (!product) return null;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(val) => {
          setOpen(val);
          if (!val) resetForm();
        }}
      >
        <DialogTrigger asChild>
          {trigger || (
            <Button>{variant ? "Edit Variant" : "Add Variant"}</Button>
          )}
        </DialogTrigger>

        <DialogContent className="sm:max-w-3xl max-h-[95vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {variant ? "Edit Variant" : "Add New Variant"}
            </DialogTitle>
            <DialogDescription>
              {variant
                ? "Update variant details below."
                : `Create a new variant for ${product.name}`}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <div className="space-y-6">
              <div className="grid gap-4 py-4">
                {/* Product Info Banner */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-900">
                        Product: {product.name}
                      </p>
                      <p className="text-xs text-blue-700 mt-1">
                        Required attributes:{" "}
                        {applicableVariants.length > 0
                          ? applicableVariants.join(", ")
                          : "None"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Dynamic Variant Attributes */}
                {applicableVariants.length > 0 && (
                  <div className="space-y-4 border rounded-lg p-4 bg-gray-50">
                    <div>
                      <FormLabel>Variant Attributes *</FormLabel>
                      <FormDescription>
                        Configure the specific attributes for this variant
                      </FormDescription>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Weight input */}
                      {applicableVariants.includes("weight") && (
                        <FormItem>
                          <FormLabel>Weight *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., 100g, 1kg, 500ml"
                              value={variantAttributes.weight || ""}
                              onChange={(e) =>
                                handleAttributeChange("weight", e.target.value)
                              }
                            />
                          </FormControl>
                          <FormDescription className="text-xs">
                            Include unit (g, kg, ml, etc.)
                          </FormDescription>
                        </FormItem>
                      )}

                      {/* Size select */}
                      {applicableVariants.includes("size") && (
                        <FormItem>
                          <FormLabel>Size *</FormLabel>
                          <Select
                            value={variantAttributes.size || ""}
                            onValueChange={(value) =>
                              handleAttributeChange("size", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select size" />
                            </SelectTrigger>
                            <SelectContent>
                              {SIZE_OPTIONS.map((size) => (
                                <SelectItem key={size} value={size}>
                                  {size}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}

                      {/* Color select */}
                      {applicableVariants.includes("color") && (
                        <FormItem>
                          <FormLabel>Color *</FormLabel>
                          <Select
                            value={variantAttributes.color || ""}
                            onValueChange={(value) =>
                              handleAttributeChange("color", value)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select color" />
                            </SelectTrigger>
                            <SelectContent>
                              {COLOR_OPTIONS.map((color) => (
                                <SelectItem key={color} value={color}>
                                  <div className="flex items-center gap-2">
                                    <div
                                      className="w-4 h-4 rounded border"
                                      style={{
                                        backgroundColor: color.toLowerCase(),
                                      }}
                                    />
                                    {color}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormItem>
                      )}
                    </div>
                  </div>
                )}

                {/* SKU */}
                <FormField
                  control={form.control}
                  name="sku"
                  rules={{ required: "SKU is required" }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SKU *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., TS-RED-M" {...field} />
                      </FormControl>
                      <FormDescription>
                        Stock Keeping Unit - must be unique
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-2 gap-x-2">
                  {/* Price */}
                  <FormField
                    control={form.control}
                    name="price"
                    rules={{
                      required: "Price is required",
                      min: { value: 0, message: "Price must be positive" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="29.99"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Selling Price */}
                  <FormField
                    control={form.control}
                    name="selling_price"
                    rules={{
                      required: "Selling Price is required",
                      min: { value: 0, message: "Price must be positive" },
                    }}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Selling Price *</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="29.99"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Variant Images */}
                <FormItem>
                  <FormLabel>Variant Images</FormLabel>
                  <FormDescription>
                    Upload images specific to this variant
                  </FormDescription>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setImageUploadOpen(true)}
                    className="w-full"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Image
                  </Button>
                  <div className="grid grid-cols-4 gap-4 mt-2">
                    {images.map((img) => (
                      <div key={img.id} className="relative group">
                        <img
                          src={img.preview}
                          alt="Variant"
                          className="w-full h-24 object-cover rounded"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(img.id)}
                          className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </FormItem>

                {/* Stock */}
                <div className="space-y-3">
                  <FormLabel>Stock by Warehouse</FormLabel>
                  <FormDescription>
                    Set initial stock levels for each warehouse (optional)
                  </FormDescription>

                  {warehouses.length === 0 ? (
                    <div className="text-sm text-muted-foreground border rounded-md p-4 text-center">
                      No warehouses available. Please add warehouses first.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {warehouses.map((warehouse) => (
                        <FormField
                          key={warehouse._id}
                          control={form.control}
                          name={`stock.${warehouse._id}`}
                          render={({ field }) => (
                            <FormItem>
                              <div className="flex items-center gap-3 border rounded-md p-3">
                                <div className="flex-1">
                                  <FormLabel className="text-sm font-medium">
                                    {warehouse.name}
                                  </FormLabel>
                                  <p className="text-xs text-muted-foreground">
                                    {warehouse.address.city},{" "}
                                    {warehouse.address.state}
                                  </p>
                                </div>
                                <FormControl>
                                  <Input
                                    disabled={variant}
                                    type="number"
                                    placeholder="0"
                                    className="w-24"
                                    min="0"
                                    value={field.value || ""}
                                    onChange={(e) => {
                                      const value = e.target.value;
                                      field.onChange(
                                        value ? parseInt(value) : ""
                                      );
                                    }}
                                  />
                                </FormControl>
                              </div>
                            </FormItem>
                          )}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Status */}
                <FormField
                  control={form.control}
                  name="isActive"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div>
                        <FormLabel className="text-base">Active</FormLabel>
                        <FormDescription>
                          Toggle variant availability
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
                <Button
                  type="button"
                  onClick={form.handleSubmit(onSubmit)}
                  disabled={mutation.isPending}
                >
                  {mutation.isPending
                    ? "Saving..."
                    : variant
                    ? "Update"
                    : "Create"}
                </Button>
              </DialogFooter>
            </div>
          </Form>
        </DialogContent>
      </Dialog>

      <ImageUploadModal
        open={imageUploadOpen}
        onOpenChange={setImageUploadOpen}
        onImageSaved={handleImageSaved}
      />
    </>
  );
}

export default VariantForm;