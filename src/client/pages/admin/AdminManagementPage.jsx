import React, { useState } from "react";

import {
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  Plus,
  Edit,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import AdminForm from "./components/AdminForm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchAllAdmins } from "../../data/admin";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DeleteConfirmation from "../../components/DeleteConfirmation";
import { toast } from "sonner";
import { oFetch } from "../../lib/ofetch";

export default function AdminManagementPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();
  const [deleteId, setDeleteId] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Fetch admins
  const { data: allAdmins = [], isLoading } = fetchAllAdmins({
    page,
    limit,
    search: searchQuery,
  });

  const admins = allAdmins.data || [];
  const meta = allAdmins.meta || { total: 0, totalPages: 1 };

  console.log("alllll", admins);
  console.log(searchQuery);

  const handlePrev = () => {
    if (page > 1) setPage(page - 1);
  };

  const handleNext = () => {
    if (page < meta?.totalPages) setPage(page + 1);
  };

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: (id) => {
      toast.loading("Deleting admin...", { id: "delete-admin" });
      return oFetch(`/admin/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      toast.success("Admin deleted successfully", { id: "delete-admin" });
      queryClient.invalidateQueries({ queryKey: ["admins"] });
    },
    onError: (err) => {
      const data = err?.response?.data || err?.data || err;
      toast.error("Failed to delete admin", {
        id: "delete-admin",
        description: data?.message || "Something went wrong",
      });
    },
  });

  const handleDelete = (adminId) => {
    console.log("adminId", adminId);
    deleteMutation.mutate(adminId);
  };

  const getRoleBadge = (role) => {
    const variants = {
      admin: "default",
      stockist: "secondary",
      manager: "outline",
      support: "outline",
      unapproved: "destructive",
    };
    return (
      <Badge variant={variants[role] || "outline"} className="capitalize">
        {role}
      </Badge>
    );
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: "bg-green-100 text-green-800 border-green-200",
      inactive: "bg-gray-100 text-gray-800 border-gray-200",
      suspended: "bg-red-100 text-red-800 border-red-200",
    };
    return (
      <Badge variant="outline" className={colors[status] || ""}>
        {status}
      </Badge>
    );
  };

  const getRoleIcon = (role) => {
    if (role === "admin") return <Shield className="w-4 h-4 text-blue-600" />;
    if (role === "unapproved")
      return <ShieldAlert className="w-4 h-4 text-red-600" />;
    return <ShieldCheck className="w-4 h-4 text-green-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Admin Management
          </h1>
          <p className="text-slate-600 mt-1">
            Manage admin users and their permissions
          </p>
        </div>
        <AdminForm
          onSuccess={() => setSearchQuery("")}
          trigger={
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Admin
            </Button>
          }
        />
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Total Admins</p>
              <p className="text-2xl font-bold text-slate-900">
                {admins?.length}
              </p>
            </div>
            <UserCog className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Active</p>
              <p className="text-2xl font-bold text-green-600">
                {admins?.filter((a) => a.status === "active").length}
              </p>
            </div>
            <Shield className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Unapproved</p>
              <p className="text-2xl font-bold text-orange-600">
                {admins?.filter((a) => a.role === "unapproved").length}
              </p>
            </div>
            <ShieldAlert className="w-8 h-8 text-orange-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Suspended</p>
              <p className="text-2xl font-bold text-red-600">
                {admins?.filter((a) => a.status === "suspended").length}
              </p>
            </div>
            <ShieldAlert className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-4 rounded-lg border border-slate-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search here..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            autoComplete="off"
            className="pl-10"
            name="admin-search"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-slate-600">Loading...</div>
        ) : admins?.length === 0 ? (
          <div className="p-8 text-center text-slate-600">
            {searchQuery
              ? "No admins found matching your search"
              : "No admins yet"}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-max">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                      User
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                      Role
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                      Created At
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {admins?.length > 0 ? (
                    admins.map((admin) => (
                      <tr
                        key={admin._id}
                        className="hover:bg-gray-50 transition"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {getRoleIcon(admin.role)}
                            <span className="text-sm font-medium text-gray-900">
                              {admin.username}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          {getRoleBadge(admin.role)}
                        </td>

                        <td className="px-6 py-4">
                          {getStatusBadge(admin.status)}
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-700">
                          {admin.createdAt
                            ? new Date(admin.createdAt).toLocaleDateString()
                            : "N/A"}
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-2">
                            <AdminForm
                              onSuccess={() => setSearchQuery("")}
                              admin={admin}
                              trigger={
                                <button className="p-1 hover:bg-green-50 rounded">
                                  <Edit className="w-5 h-5 text-green-600" />
                                </button>
                              }
                            />

                            <button
                              onClick={() => setDeleteId(admin._id)}
                              className="p-1 hover:bg-red-50 rounded"
                            >
                              <Trash2 className="w-5 h-5 text-red-600" />
                            </button>
                            <DeleteConfirmation
                              open={deleteId === admin._id}
                              setOpen={(val) => !val && setDeleteId(null)}
                              onConfirm={() => handleDelete(admin._id)}
                              title={`Delete ${admin.username}?`}
                              description="This action cannot be undone."
                            />
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-6 text-gray-500"
                      >
                        No admins found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-700">
                Showing <span className="font-medium">{admins?.length}</span> of{" "}
                <span className="font-medium">{meta?.total}</span> admins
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
        )}
      </div>
    </div>
  );
}
