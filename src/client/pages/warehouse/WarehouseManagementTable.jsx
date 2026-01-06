import { Mail, MapPin, Pencil, Phone, Trash2 } from "lucide-react";
import { fetchWarehouses } from "../../data/warehouse";
import WarehouseForm from "./components/WarehouseForm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { oFetch } from "../../lib/ofetch";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import DeleteConfirmation from "../../components/DeleteConfirmation";

function WarehouseManagementTable() {
  const [deleteId, setDeleteId] = useState(null);
  const queryClient = useQueryClient();

  const { data: warehouses = [], isLoading, refetch } = fetchWarehouses();

  const deleteMutation = useMutation({
    mutationFn: (id) => {
      toast.loading("Deleting warehouse...", { id: "delete-warehouse" });
      return oFetch(`/warehouse/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      toast.success("Warehouse deleted successfully", {
        id: "delete-warehouse",
      });
      refetch();
    },
    onError: (err) => {
      const message = err?.response?.data?.message || "Failed to delete";
      toast.error(message, { id: "delete-warehouse" });
    },
  });

  const handleDelete = (warehouse) => {
    deleteMutation.mutate(warehouse);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading warehouses...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Warehouse Management</h1>
          <p className="text-gray-600 mt-1">
            Manage your warehouse locations and inventory centers
          </p>
        </div>
        <WarehouseForm />
      </div>

      {warehouses?.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed">
          <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No warehouses yet
          </h3>
          <p className="text-gray-600 mb-4">
            Get started by creating your first warehouse location
          </p>
          <WarehouseForm />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Address
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {warehouses?.map((warehouse) => (
                  <tr key={warehouse._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <MapPin className="w-5 h-5 text-gray-400 mr-3" />
                        <div className="text-sm font-medium text-gray-900">
                          {warehouse.name}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {warehouse.contact.name || ""}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        {warehouse.contact?.phone && (
                          <>
                            <Phone className="w-3 h-3" />
                            {warehouse.contact.phone}
                          </>
                        )}
                      </div>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        {warehouse.contact?.email && (
                          <>
                            <Mail className="w-3 h-3" />
                            {warehouse.contact.email}
                          </>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {warehouse.address?.addressLine1 || "—"} <br />
                        {warehouse.address?.addressLine2 || ""}
                      </div>
                      <div className="text-sm text-gray-500">
                        {[
                          warehouse.address?.city,
                          warehouse.address?.state,
                          warehouse.address?.pincode,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </div>
                      <div className="text-sm text-gray-500">
                        {warehouse.address?.country}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          warehouse.isActive
                            ? "bg-green-100 text-green-800"
                            : "bg-red-100 text-red-800"
                        }`}
                      >
                        {warehouse.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <WarehouseForm
                          warehouse={warehouse}
                          trigger={
                            <Button variant="ghost" size="sm">
                              <Pencil className="w-4 h-4" />
                            </Button>
                          }
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteId(warehouse._id)}
                          className="text-red-600 hover:text-red-900 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>

                        <DeleteConfirmation
                          open={deleteId === warehouse._id}
                          setOpen={(val) => !val && setDeleteId(null)}
                          onConfirm={() => handleDelete(warehouse._id)}
                          title={`Delete ${warehouse.name}`}
                          description="This action cannot be undone"
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-4 text-sm text-gray-600">
        Total warehouses: {warehouses.length}
      </div>
    </div>
  );
}

export default WarehouseManagementTable;
