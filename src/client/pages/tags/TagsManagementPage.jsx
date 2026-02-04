import React, { useState } from "react";
import { Search, Plus, Edit2, Trash2 } from "lucide-react";
import TagForm from "./components/TagForm";
import DeleteConfirmation from "../../components/DeleteConfirmation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "../../lib/ofetch";
import { fetchAllTags } from "@/data/tags";

const TagsManagementPage = () => {
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  const { data: allTags, refetch } = fetchAllTags({
    page,
    limit,
    search,
  });

  const tags = allTags?.data || [];
  const meta = allTags?.pagination || { total: 0, totalPages: 1 };
  console.log(meta)
  const handleSearchClear = () => {
    setSearch("");
  };

  const handleDelete = (id) => {
    console.log("delete", id);
    mutation.mutate(id);
  };

  const mutation = useMutation({
    mutationFn: (id) => {
      const url = `/tag/${id}`;
      const method = "DELETE";

      toast.loading("Deleting...", {
        id: "tag-action",
      });

      return oFetch(url, {
        method,
      });
    },
    onSuccess: () => {
      toast.success("Tag deleted", {
        id: "tag-action",
      });
      refetch();
      setDeleteId(null);
    },
    onError: (err) => {
      const message =
        err?.response?.data?.message || err?.message || "Failed to delete tag";
      toast.error("Action failed", {
        id: "tag-action",
        description: message,
      });
    },
  });

  const handlePrev = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNext = () => {
    if (page < meta?.totalPages) setPage(page + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Tags Management
          </h1>
          <p className="text-gray-600 mt-1">Manage your tags here</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-4 mb-4">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <div className="relative w-full sm:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search tags..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-20 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              {search && (
                <button
                  onClick={handleSearchClear}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                >
                  Clear
                </button>
              )}
            </div>

            <TagForm
              onSuccess={refetch}
              trigger={
                <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg whitespace-nowrap">
                  <Plus className="w-5 h-5" />
                  Add Tag
                </button>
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
                    Name
                  </th>

                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Description
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {tags?.length > 0 ? (
                  tags.map((tag) => (
                    <tr key={tag._id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium text-gray-900">
                            {tag.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-sm text-gray-700">
                        {tag.description || "-"}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            tag.isActive
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {tag.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <TagForm
                            tag={tag}
                            onSuccess={refetch}
                            trigger={
                              <button className="p-1 hover:bg-green-50 rounded">
                                <Edit2 className="w-5 h-5 text-green-600" />
                              </button>
                            }
                          />
                          <button
                            className="p-1 hover:bg-red-50 rounded"
                            onClick={() => setDeleteId(tag._id)}
                          >
                            <Trash2 className="w-5 h-5 text-red-600" />
                          </button>

                          <DeleteConfirmation
                            open={deleteId === tag._id}
                            setOpen={(val) => !val && setDeleteId(null)}
                            onConfirm={() => handleDelete(tag._id)}
                            title={`Delete ${tag.name}`}
                            description="This action cannot be undone"
                          />
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center py-6 text-gray-500">
                      {search
                        ? "No tags found matching your search"
                        : "No tags found"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{tags?.length}</span> of{" "}
              <span className="font-medium">{meta?.total}</span> tags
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
                Page {page} of {meta.pages || 1}
              </span>
              <button
                onClick={handleNext}
                disabled={page >= meta.pages}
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
};

export default TagsManagementPage;
