import { useState } from "react";
import { Search, Plus, Edit2, Trash2, Eye } from "lucide-react";
import { fetchCategories } from "../../data/category";
import { CategoryFormDialog } from "./components/CategoryForm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import DeleteConfirmation from "../../components/DeleteConfirmation";
import { oFetch } from "@/lib/ofetch";
import { Link } from "react-router-dom";

export default function CategoryPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const queryClient = useQueryClient();

  // Fetch categories with pagination & search
  const {
    data: allCategory = {},
    refetch,
    isLoading,
  } = fetchCategories({
    page,
    limit,
    search: searchTerm,
  });

  const categories = allCategory?.data || [];
  const meta = allCategory?.meta || { total: 0, totalPages: 1 };

  // Delete mutation
  const mutation = useMutation({
    mutationFn: (id) => {
      const url = `/category/${id}`;
      const method = "DELETE";

      toast.loading("Deleting...", { id: "category-action" });
      return oFetch(url, { method });
    },
    onSuccess: () => {
      toast.success("Category deleted", { id: "category-action" });
      setDeleteId(null);
      refetch();
      queryClient.invalidateQueries(["categories"]);
    },
    onError: (err) => {
      toast.error("Action failed", {
        id: "category-action",
        description: err?.message || "Something went wrong",
      });
    },
  });

  const handleDelete = (id) => {
    mutation.mutate(id);
  };

  // Pagination handlers
  const handlePrev = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNext = () => {
    if (page < meta.totalPages) setPage(page + 1);
  };

  return (
    <div className="min-h-screen bg-white rounded-lg p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Category Management
          </h1>
          <p className="text-gray-600 mt-1">Manage your product categories</p>
        </div>

        {/* Top Actions Bar */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            {/* Search Bar */}
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              />
            </div>

            {/* Add Category Button */}
            <CategoryFormDialog
              categories={categories}
              trigger={
                <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                  <Plus className="w-5 h-5" />
                  Add Category
                </button>
              }
              onSuccess={refetch} // refetch your data
            />
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-max">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Level
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Parent Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <tr
                      key={category._id}
                      className="hover:bg-gray-50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {category.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          Level {category.level}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {category.parent ? category.parent.name : "-"}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            category.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/category/${category._id}`}
                            className="text-gray-600 hover:text-blue-600 p-1 rounded hover:bg-blue-50 transition-colors"
                            title="View"
                          >
                            <Eye className="w-5 h-5" />
                          </Link>
                          <CategoryFormDialog
                            category={category}
                            categories={categories}
                            trigger={
                              <button
                                className="text-gray-600 hover:text-green-600 p-1 rounded hover:bg-green-50 transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                            }
                            onSuccess={refetch}
                          />
                          <DeleteConfirmation
                            open={deleteId === category._id}
                            setOpen={(val) => !val && setDeleteId(null)}
                            onConfirm={() => handleDelete(category._id)}
                            title={`Delete ${category.name}?`}
                            description="This action cannot be undone."
                          />
                          <button
                            onClick={() => setDeleteId(category._id)}
                            className="text-gray-600 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-6 py-8 text-center text-gray-500"
                    >
                      No categories found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{categories.length}</span>{" "}
              of <span className="font-medium">{meta.total}</span> categories
            </div>
            <div className="flex gap-2">
              <button
                onClick={handlePrev}
                disabled={page <= 1}
                className="px-3 py-1 border border-gray-300 rounded hover:bg-gray-50 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="px-3 py-1 text-sm text-gray-700">
                Page {page} of {meta.totalPages || 1}
              </span>
              <button
                onClick={handleNext}
                disabled={page >= meta.totalPages}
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
