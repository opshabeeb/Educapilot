import React, { useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  ChevronRight,
  FolderOpen,
  Folder,
} from "lucide-react";
import { useParams } from "react-router-dom";
import {
  fetchCategories,
  fetchCategoriesById,
  fetchSubCategories,
} from "../../data/category";
import { CategoryFormDialog } from "./components/CategoryForm";
import DeleteConfirmation from "../../components/DeleteConfirmation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "@/lib/ofetch";

const CategoryDetailPage = () => {
  const { id } = useParams();
  const { data: categories = [] } = fetchCategories();
  const { data: category, refetch } = fetchCategoriesById(id);
  const { data: children, refetch: refetchChildren } = fetchSubCategories(id);

  const [deleteId, setDeleteId] = useState(null); // added state for delete modal

  const handleDelete = (id) => {
    mutation.mutate(id);
    setDeleteId(null);
  };

  const mutation = useMutation({
    mutationFn: (id) => {
      const url = `/category/${id}`;
      const method = "DELETE";

      toast.loading("deleting...", {
        id: "category-action",
      });

      return oFetch(url, {
        method,
      });
    },
    onSuccess: () => {
      toast.success("category deleted", {
        id: "category-action",
      });
      refetchChildren();
    },
    onError: (res) => {
      toast.error("Action failed", {
        id: "category-action",
        description: message,
      });
    },
  });

  return (
    <div className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center text-sm text-slate-600 mb-4">
            <span>Categories</span>
            <ChevronRight className="w-4 h-4 mx-2" />
            <span className="text-slate-900 font-medium">{category?.name}</span>
          </div>

          <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-8">
            <div className="flex items-start justify-between">
              <div className="flex items-center space-x-4">
                <div className="bg-linear-to-br from-blue-500 to-blue-600 p-4 rounded-xl shadow-lg">
                  <FolderOpen className="w-8 h-8 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">
                    {category?.name}
                  </h1>
                  <div className="flex items-center space-x-4 mt-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      Level {category?.level}
                    </span>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        category?.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {category?.isActive ? "Active" : "Inactive"}
                    </span>
                    <span className="text-sm text-slate-600">
                      {children?.length} subcategories
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sub-categories Section */}
        {children && children.length > 0 && (
          <div className="bg-white rounded-2xl shadow-lg border border-slate-200">
            <div className="p-6 border-b border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-slate-900">
                  Sub-categories
                </h2>
                <CategoryFormDialog
                  categories={categories}
                  defaultParent={category?._id}
                  trigger={
                    <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
                      <Plus className="w-5 h-5" />
                      Add Sub Category
                    </button>
                  }
                  onSuccess={refetchChildren}
                />
              </div>
            </div>

            <div className="p-6">
              {children?.length === 0 ? (
                <div className="text-center py-12">
                  <Folder className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <p className="text-slate-500 text-lg">
                    No sub-categories found
                  </p>
                  <p className="text-slate-400 text-sm mt-2">
                    {searchTerm
                      ? "Try a different search term"
                      : "Add your first sub-category to get started"}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {children?.map((child) => (
                    <div
                      key={child._id}
                      className={`group relative bg-linear-to-br from-slate-50 to-white border-2 rounded-xl p-5 transition-all hover:shadow-lg ${
                        child.isActive
                          ? "border-slate-200 hover:border-blue-300"
                          : "border-slate-200 opacity-60"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div
                            className={`p-2 rounded-lg ${
                              child.isActive ? "bg-blue-100" : "bg-slate-200"
                            }`}
                          >
                            <Folder
                              className={`w-5 h-5 ${
                                child.isActive
                                  ? "text-blue-600"
                                  : "text-slate-400"
                              }`}
                            />
                          </div>
                          <div>
                            <h3 className="font-semibold text-slate-900">
                              {child.name}
                            </h3>
                            <span className="text-xs text-slate-500">
                              Level {child.level}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-200">
                        <button
                          className={`text-xs px-3 py-1 rounded-full font-medium transition-colors ${
                            child.isActive
                              ? "bg-green-100 text-green-700 hover:bg-green-200"
                              : "bg-red-100 text-red-700 hover:bg-red-200"
                          }`}
                        >
                          {child.isActive ? "Active" : "Inactive"}
                        </button>

                        <div className="flex items-center space-x-2">
                          <CategoryFormDialog
                            category={child}
                            categories={categories}
                            defaultParent={category?._id}
                            trigger={
                              <button
                                className="text-gray-600 hover:text-green-600 p-1 rounded hover:bg-green-50 transition-colors"
                                title="Edit"
                              >
                                <Edit2 className="w-5 h-5" />
                              </button>
                            }
                            onSuccess={refetchChildren}
                          />

                          <DeleteConfirmation
                            open={deleteId === child._id}
                            setOpen={(val) => !val && setDeleteId(null)}
                            onConfirm={() => handleDelete(child._id)}
                            title={`Delete ${child.name}?`}
                            description="This action cannot be undone."
                          />

                          <button
                            onClick={() => setDeleteId(child._id)}
                            className="text-gray-600 hover:text-red-600 p-1 rounded hover:bg-red-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDetailPage;
