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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { fetchCategories } from "../../../data/category";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "@/lib/ofetch";
import { X, Plus } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import ImageUploadModal from "@/components/ImageUploadModal";

// Available variant types
const VARIANT_TYPES = [
  { id: "weight", label: "Weight", inputType: "text" },
  { id: "size", label: "Size", inputType: "select" },
  { id: "color", label: "Color", inputType: "select" },
];

function ProductForm({ product, trigger, onSuccess }) {
  const [open, setOpen] = useState(false);
  const [imageUploadOpen, setImageUploadOpen] = useState(false);
  const [images, setImages] = useState([]);
  const [mainImage, setMainImage] = useState(null);
  const [selectedParent, setSelectedParent] = useState("");
  const [selectedSub, setSelectedSub] = useState("");
  const [description, setDescription] = useState("");
  const [applicableVariants, setApplicableVariants] = useState([]);
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      name: "",
      category: "",
      brand: "",
      minimum_order_quantity: 1,
      minimum_shipping_days: 1,
      maximum_shipping_days: 7,
      initial_rating: 5,
      isActive: true,
    },
  });

  const { data: allcategories = [] } = fetchCategories();
  const categories = allcategories.data || [];
  const parentCategories = categories?.filter((cat) => !cat.parent);
  const subCategories = categories?.filter(
    (cat) => cat.parent === selectedParent || cat.parent?._id === selectedParent
  );

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ["bold", "italic", "underline", "strike"],
      [{ list: "ordered" }, { list: "bullet" }],
      [{ color: [] }, { background: [] }],
      ["link"],
      ["clean"],
    ],
  };

  const formats = [
    "header",
    "bold",
    "italic",
    "underline",
    "strike",
    "list",
    "bullet",
    "color",
    "background",
    "link",
  ];

  const resetForm = () => {
    form.reset({
      name: "",
      brand: "",
      minimum_order_quantity: 1,
      minimum_shipping_days: 1,
      maximum_shipping_days: 7,
      initial_rating: 5,
      isActive: true,
    });
    setSelectedParent("");
    setSelectedSub("");
    setImages([]);
    setMainImage(null);
    setDescription("");
    setApplicableVariants([]);
  };

  useEffect(() => {
    if (!open) return;

    if (product) {
      const selectedCat = categories.find(
        (c) => c._id === product.category?._id
      );
      setSelectedParent(selectedCat?.parent?._id || selectedCat?._id || "");
      setSelectedSub(selectedCat?.parent?._id ? selectedCat._id : "");

      form.reset({
        name: product.name || "",
        brand: product.brand || "",
        isActive: product.isActive ?? true,
        minimum_order_quantity: product.minimum_order_quantity || 1,
        minimum_shipping_days: product.minimum_shipping_days || 1,
        maximum_shipping_days: product.maximum_shipping_days || 7,
        initial_rating: product.initial_rating || 5,
      });

      setDescription(product.description || "");
      setApplicableVariants(product.applicable_variants || []);

      const formattedImages =
        product.images?.map((img, index) => ({
          id: `existing-${index}`,
          type: "url",
          url: img,
          preview: img,
          existing: true,
        })) || [];
      setImages(formattedImages);

      if (product.main_image) {
        setMainImage({
          id: "main-existing",
          type: "url",
          url: product.main_image,
          preview: product.main_image,
          existing: true,
        });
      }
    } else {
      resetForm();
    }
  }, [open, product, categories]);

  const handleImageSaved = (imageData, isMain = false) => {
    const newImage = {
      id: Date.now(),
      ...imageData,
      preview:
        imageData.type === "url"
          ? imageData.url
          : URL.createObjectURL(imageData.file),
    };

    if (isMain) {
      setMainImage(newImage);
    } else {
      setImages((prev) => [...prev, newImage]);
    }
  };

  const removeImage = (id) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleVariantToggle = (variantId) => {
    setApplicableVariants((prev) => {
      if (prev.includes(variantId)) {
        return prev.filter((id) => id !== variantId);
      } else {
        return [...prev, variantId];
      }
    });
  };

  const onSubmit = (values) => {
    const formData = new FormData();
    const finalCategory = selectedSub || selectedParent;

    formData.append("name", values.name);
    formData.append("brand", values.brand);
    formData.append("category", finalCategory);
    formData.append("description", description);
    formData.append("isActive", values.isActive);
    formData.append("minimum_order_quantity", values.minimum_order_quantity);
    formData.append("minimum_shipping_days", values.minimum_shipping_days);
    formData.append("maximum_shipping_days", values.maximum_shipping_days);
    formData.append("initial_rating", values.initial_rating);

    // Append applicable variants as JSON string or array
    applicableVariants.forEach((variant) => {
      formData.append("applicable_variants[]", variant);
    });

    const fileImages = images.filter((img) => img.type === "file");
    const urlImages = images.filter((img) => img.type === "url");

    fileImages.forEach((img) => formData.append("images", img.file));
    urlImages.forEach((img) => formData.append("imageUrls[]", img.url));

    if (mainImage) {
      if (mainImage.type === "file") {
        formData.append("main_image", mainImage.file);
      } else {
        formData.append("main_image", mainImage.url);
      }
    }

    mutation.mutate(formData);
  };

  const mutation = useMutation({
    mutationFn: (data) => {
      const isEditing = !!product;
      const url = isEditing ? `/product/${product._id}` : "/product";
      const method = isEditing ? "PUT" : "POST";

      toast.loading(isEditing ? "Updating..." : "Creating...", {
        id: "product-action",
      });

      return oFetch(url, { method, body: data });
    },
    onSuccess: () => {
      toast.success(product ? "Product updated" : "Product created", {
        id: "product-action",
      });
      setOpen(false);
      resetForm();
      onSuccess?.();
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

      toast.error("Action failed", {
        id: "product-action",
        description,
      });
    },
  });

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
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              {product ? "Edit Product" : "Add Product"}
            </Button>
          )}
        </DialogTrigger>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {product ? "Edit Product" : "Add New Product"}
            </DialogTitle>
            <DialogDescription>
              {product
                ? "Update product details below."
                : "Create a new product."}
            </DialogDescription>
          </DialogHeader>

          <Form {...form}>
            <div className="space-y-6">
              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                rules={{ required: "Name is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Product name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Categories */}
              <div className="grid grid-cols-2 gap-4">
                <FormItem>
                  <FormLabel>Category *</FormLabel>
                  <Select
                    value={selectedParent}
                    onValueChange={(value) => {
                      setSelectedParent(value);
                      setSelectedSub("");
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {parentCategories.map((cat) => (
                        <SelectItem key={cat._id} value={cat._id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormItem>

                {subCategories.length > 0 && (
                  <FormItem>
                    <FormLabel>Sub Category</FormLabel>
                    <Select value={selectedSub} onValueChange={setSelectedSub}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select sub category" />
                      </SelectTrigger>
                      <SelectContent>
                        {subCategories.map((sub) => (
                          <SelectItem key={sub._id} value={sub._id}>
                            {sub.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              </div>

              {/* Brand */}
              <FormField
                control={form.control}
                name="brand"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Brand</FormLabel>
                    <FormControl>
                      <Input placeholder="Brand name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Order and Shipping Details */}
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="minimum_order_quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Min Order Qty</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="minimum_shipping_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Min Ship Days</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maximum_shipping_days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Max Ship Days</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="1"
                          {...field}
                          onChange={(e) =>
                            field.onChange(parseInt(e.target.value))
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Initial Rating */}
              <FormField
                control={form.control}
                name="initial_rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Initial Rating</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        max="5"
                        step="0.1"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormDescription>Rating from 0 to 5</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Applicable Variants */}
              <FormItem>
                <FormLabel>Applicable Variants</FormLabel>
                <FormDescription>
                  Select which variant types apply to this product
                </FormDescription>
                <div className="flex flex-wrap gap-4 mt-2">
                  {VARIANT_TYPES.map((variant) => (
                    <div
                      key={variant.id}
                      className="flex items-center space-x-2"
                    >
                      <Checkbox
                        id={variant.id}
                        checked={applicableVariants.includes(variant.id)}
                        onCheckedChange={() => handleVariantToggle(variant.id)}
                      />
                      <label
                        htmlFor={variant.id}
                        className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                      >
                        {variant.label}
                      </label>
                    </div>
                  ))}
                </div>
                {applicableVariants.length > 0 && (
                  <div className="mt-2 p-3 bg-blue-50 rounded-md">
                    <p className="text-sm text-blue-800">
                      <strong>Selected variants:</strong>{" "}
                      {applicableVariants.join(", ")}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">
                      • Weight: Text input (e.g., "100g", "1kg")
                      <br />
                      • Size: Select options (S, M, L, XL, etc.)
                      <br />• Color: Select options (Red, Blue, Green, etc.)
                    </p>
                  </div>
                )}
              </FormItem>

              {/* Description */}
              <FormItem>
                <FormLabel>Description</FormLabel>
                <div className="h-64">
                  <ReactQuill
                    theme="snow"
                    value={description}
                    onChange={setDescription}
                    modules={modules}
                    formats={formats}
                    className="h-48"
                  />
                </div>
                <FormDescription>
                  Add a detailed description of your product
                </FormDescription>
              </FormItem>

              {/* Main Image */}
              <FormItem>
                <FormLabel>Main Image</FormLabel>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setImageUploadOpen(true)}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Main Image
                </Button>
                {mainImage && (
                  <div className="relative w-32 h-32 mt-2">
                    <img
                      src={mainImage.preview}
                      alt="Main"
                      className="w-full h-full object-cover rounded"
                    />
                    <button
                      type="button"
                      onClick={() => setMainImage(null)}
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </FormItem>

              {/* Gallery Images */}
              <FormItem>
                <FormLabel>Images</FormLabel>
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
                        alt="Gallery"
                        className="w-full h-24 object-cover rounded"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </FormItem>

              {/* Active Switch */}
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel>Active</FormLabel>
                      <FormDescription>
                        Toggle product visibility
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
                    : product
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
        onImageSaved={(img) => handleImageSaved(img, mainImage ? false : true)}
      />
    </>
  );
}

export default ProductForm;
