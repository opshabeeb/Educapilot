import React, { useState, useEffect } from "react";
import { Pencil, Trash2, Plus, ChevronRight, Box } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { fetchProductBySlug } from "../../data/product";
import { fetchVarientsByProduct } from "../../data/varients";
import VariantForm from "./components/VarientForm";
import DeleteConfirmation from "../../components/DeleteConfirmation";
import { useMutation } from "@tanstack/react-query";
import { oFetch } from "@/lib/oFetch";
import { toast } from "sonner";
import ProductForm from "./components/ProductForm";

const ProductDetailPage = () => {
  const [deleteId, setDeleteId] = useState(null);
  const [activeImage, setActiveImage] = useState("");

  const { slug } = useParams();
  const { data: product, isLoading: loading } = fetchProductBySlug(slug);
  const { data: varients, refetch } = fetchVarientsByProduct({
    product: product?._id,
    options: { enabled: !!product?._id },
  });

  const galleryImages = [
    product?.main_image, // main image first
    ...(product?.images?.filter((img) => img !== product.main_image) || []),
  ];

  // Move mutation hook BEFORE any conditional returns
  const mutation = useMutation({
    mutationFn: (id) => {
      const url = `/varient/${id}`;
      const method = "DELETE";

      toast.loading("Deleting...", {
        id: "Variant-action",
      });

      return oFetch(url, { method });
    },
    onSuccess: () => {
      toast.success("Variant deleted", {
        id: "Variant-action",
      });
      refetch();
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Failed to delete variant";
      toast.error("Action failed", {
        id: "Variant-action",
        description: message,
      });
    },
  });

  useEffect(() => {
    if (product && product.main_image) {
      setActiveImage(product.main_image);
    } else if (product && product?.images && product.images.length > 0) {
      setActiveImage(product.images[0]);
    }
  }, [product]);

  // Conditional returns AFTER all hooks
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Product not found</div>
      </div>
    );
  }

  const handleDelete = (id) => {
    mutation.mutate(id);
    setDeleteId(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex items-center text-sm text-slate-600 mb-4">
          <Link to="/products" className="hover:text-slate-900 transition">
            <span>Products</span>
          </Link>
          <ChevronRight className="w-4 h-4 mx-2" />
          <span className="text-slate-900 font-medium">{product?.name}</span>
        </div>

        {/* Product Header */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Images Section */}
            <div className="flex flex-col gap-4">
              {/* Large Main Image */}
              <div className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                />
              </div>

              {/* Thumbnail Row */}
              {galleryImages.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {galleryImages.map((img, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveImage(img)}
                      className={`relative shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                        activeImage === img
                          ? "border-blue-500 ring-2 ring-blue-200"
                          : "border-slate-200 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`View ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between">
                  <h1 className="text-3xl font-bold text-slate-900 mb-2">
                    {product.name}
                  </h1>

                  <ProductForm
                    product={product}
                    trigger={
                      <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                        <Pencil size={18} />
                      </button>
                    }
                  />
                </div>

                {product.brand && (
                  <p className="text-lg text-slate-600">{product.brand}</p>
                )}
              </div>

              <div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    product.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {product.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              {product.description && (
                <div
                  className="prose prose-sm max-w-none text-slate-700"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              )}

              <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
                {product?.category?.parent && (
                  <p className="text-slate-600">
                    <strong className="text-slate-900">Parent Category:</strong>{" "}
                    {product.category.parent.name}
                  </p>
                )}
                <p className="text-slate-600">
                  <strong className="text-slate-900">Category:</strong>{" "}
                  {product.category.name}
                </p>
                <p className="text-slate-600">
                  <strong className="text-slate-900">Slug:</strong>{" "}
                  {product.slug}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Variants Section */}
        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-slate-900">
              Product Variants
            </h2>

            <VariantForm
              product={product}
              onSuccess={() => refetch()}
              trigger={
                <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition shadow-sm">
                  <Plus size={20} />
                  Add Variant
                </button>
              }
            />
          </div>

          {!varients || varients.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <p className="text-lg">No variants available</p>
              <p className="text-sm mt-2">
                Click "Add Variant" to create the first variant
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {varients.map((variant) => (
                <div
                  key={variant._id}
                  className="border border-slate-200 rounded-xl p-5 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold text-slate-900">
                          {variant.sku}
                        </h3>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            variant.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {variant.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                      <p className="text-2xl font-bold text-blue-600">
                        ${variant.price.toFixed(2)}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <VariantForm
                        variant={variant}
                        product={product}
                        onSuccess={() => refetch()}
                        trigger={
                          <button className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition">
                            <Pencil size={18} />
                          </button>
                        }
                      />
                      <Link to={`/inventory?productId=${product._id}`}>
                        <button className="p-2 text-cyan-500 hover:bg-blue-50 rounded-lg transition">
                          <Box size={18} />
                        </button>
                      </Link>

                      <button
                        onClick={() => setDeleteId(variant._id)}
                        className="p-2 text-slate-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                        title="Delete variant"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Attributes */}
                  {variant.attributes && variant.attributes.length > 0 && (
                    <div className="mb-4">
                      <p className="text-sm font-semibold text-slate-700 mb-2">
                        Attributes:
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {variant.attributes.map((attr, idx) => (
                          <span
                            key={idx}
                            className="bg-slate-100 px-3 py-1.5 rounded-full text-sm"
                          >
                            <span className="text-slate-600">{attr.key}:</span>{" "}
                            <strong className="text-slate-900">
                              {attr.value}
                            </strong>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Stock Information */}
                  {variant.stock && variant.stock.length > 0 && (
                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-2">
                        Stock Information:
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {variant.stock.map((s, idx) => (
                          <div
                            key={idx}
                            className="bg-slate-50 px-4 py-2.5 rounded-lg text-sm border border-slate-100"
                          >
                            <span className="font-medium text-slate-900">
                              {s.warehouse.name}:
                            </span>
                            <span className="ml-2 text-slate-700">
                              {s.stock} units
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Delete Confirmation Dialog */}
        <DeleteConfirmation
          open={deleteId !== null}
          setOpen={(val) => !val && setDeleteId(null)}
          onConfirm={() => handleDelete(deleteId)}
          title="Delete Variant?"
          description="This action cannot be undone. Are you sure you want to delete this variant?"
        />
      </div>
    </div>
  );
};

export default ProductDetailPage;
