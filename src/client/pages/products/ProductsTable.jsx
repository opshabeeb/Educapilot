import React, { useState } from "react";
import { Search, Plus, Eye, Edit2, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchProducts } from "../../data/product";
import ProductForm from "./components/ProductForm";
import DeleteConfirmation from "../../components/DeleteConfirmation";
import { useMutation } from "@tanstack/react-query";
import { oFetch } from "../../lib/ofetch";
import { toast } from "sonner";

function ProductsTable() {
  const [search, setSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const {
    data: response,
    isLoading,
    refetch,
  } = fetchProducts({ page, limit, search: searchQuery });

  // return JSON.stringify(response);

  const products = response?.data || [];
  const firstProduct = response?.pagination || {};
  const total = firstProduct.total || 0;
  const pages = firstProduct.pages || 0;

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchQuery(search);
    setPage(1);
  };

  const handleSearchClear = () => {
    setSearch("");
    setSearchQuery("");
    setPage(1);
  };

  const handleDelete = (id) => {
    mutation.mutate(id);
  };

  const mutation = useMutation({
    mutationFn: (id) => {
      toast.loading("Deleting...", {
        id: "product-action",
      });

      return oFetch(`/product/${id}`, {
        method: "DELETE",
      });
    },
    onSuccess: () => {
      toast.success("Product deleted", {
        id: "product-action",
      });
      refetch();
      setDeleteId(null);
    },
    onError: (err) => {
      const message =
        err?.response?.data?.message || err?.message || "Failed to delete";
      toast.error("Action failed", {
        id: "product-action",
        description: message,
      });
    },
  });

  const startItem = total === 0 ? 0 : (page - 1) * limit + 1;
  const endItem = Math.min(page * limit, total);

  return (
    <div className="min-h-screen bg-white rounded-lg p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Products Management
          </h1>
          <p className="text-gray-600 mt-1">Manage your products here</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearch(e);
                  }
                }}
                className="w-full pl-10 pr-20 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {searchQuery && (
                <button
                  onClick={handleSearchClear}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear
                </button>
              )}
            </div>

            <ProductForm
              onSuccess={refetch}
              trigger={
                <Link className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg whitespace-nowrap">
                  <Plus className="w-5 h-5" />
                  Add Product
                </Link>
              }
            />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Image
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Brand
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Variants
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {isLoading ? (
                  <tr>
                    <td colSpan="7" className="text-center py-6">
                      Loading...
                    </td>
                  </tr>
                ) : products.length > 0 ? (
                  products.map((product) => (
                    <tr
                      key={product._id}
                      className="hover:bg-gray-50 transition"
                    >
                      <td className="px-6 py-4">
                        <img
                          src={
                            product.main_image ||
                            product.images?.[0] ||
                            "/placeholder.png"
                          }
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      </td>

                      <td className="px-6 py-4 text-sm font-medium text-gray-900">
                        {product.name}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {product.category?.name || "-"}
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {product.brand || "-"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            product.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {product.variantCount || 0}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <Link
                            to={`/products/${product.slug}`}
                            className="p-1 hover:bg-blue-50 rounded"
                          >
                            <Eye className="w-5 h-5 text-blue-600" />
                          </Link>

                          <ProductForm
                            product={product}
                            onSuccess={refetch}
                            trigger={
                              <Link className="p-1 hover:bg-green-50 rounded">
                                <Edit2 className="w-5 h-5 text-green-600" />
                              </Link>
                            }
                          />

                          <DeleteConfirmation
                            open={deleteId === product._id}
                            setOpen={() => setDeleteId(null)}
                            onConfirm={() => handleDelete(product._id)}
                            title={`Delete ${product.name}?`}
                            description="This action cannot be undone."
                          />

                          <button
                            className="p-1 hover:bg-red-50 rounded"
                            onClick={() => setDeleteId(product._id)}
                          >
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="text-center py-6 text-gray-500">
                      {searchQuery
                        ? "No products found matching your search"
                        : "No products found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{startItem}</span> to{" "}
              <span className="font-medium">{endItem}</span> of{" "}
              <span className="font-medium">{total}</span> products
            </div>
            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm text-gray-700">
                Page {page} of {pages}
              </span>
              <button
                disabled={page >= pages}
                onClick={() => setPage(page + 1)}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductsTable;
