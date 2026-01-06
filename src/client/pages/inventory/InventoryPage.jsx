import React, { useState } from "react";
import {
  Package,
  TrendingUp,
  TrendingDown,
  Layers,
  Warehouse,
  Tag,
  Search,
  Filter,
  Plus,
} from "lucide-react";
import { useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  fetchInventoryEntries,
  fetchInventorySummery,
} from "../../data/inventory";
import { fetchWarehouses } from "../../data/warehouse";
import {
  fetchVarientsByProduct,
  fetchVarientsWithVarient,
} from "../../data/varients";
import { useQuery } from "@tanstack/react-query";
import InventoryForm from "./components/InventoryForm";
import { fetchProductById } from "../../data/product";

const InventoryPage = () => {
  const [variantId, setVariantId] = useState();
  const [warehouseId, setWarehouseId] = useState();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchParams] = useSearchParams();
  const productId = searchParams.get("productId");
  const { data: product } = fetchProductById(productId);
  console.log("wwwwwaaare", warehouseId);
  const { data: summaryData } = fetchInventorySummery({
    productId,
    warehouseId,
    variantId,
  });
  const { data: entries } = fetchInventoryEntries({
    productId,
    variantId,
    warehouseId,
    search: searchTerm,
  });
  const summary = summaryData?.summary;
  const { data: warehouses } = fetchWarehouses();
  const { data: variants } = fetchVarientsByProduct({ product: productId });

  // const entries = [
  //   {
  //     id: "ue06qv7a",
  //     quantity: -1,
  //     type: "DAMAGED",
  //     product: "Karen Raymond",
  //     sku: "Autem minim et obcae",
  //     size: "Medium",
  //     notes: "test",
  //     createdBy: "Admin User",
  //     email: "petbrooadmin@mailinator.com",
  //     createdAt: "12/26/2025 5:14:45 PM",
  //     warehouse: "Warehouse A",
  //     variant: "Blue",
  //   },
  //   {
  //     id: "9amih94w",
  //     quantity: 1,
  //     type: "PURCHASE",
  //     product: "Karen Raymond",
  //     sku: "Autem minim et obcae",
  //     size: "Medium",
  //     notes: "cvb",
  //     createdBy: "Admin User",
  //     email: "petbrooadmin@mailinator.com",
  //     createdAt: "12/26/2025 5:13:46 PM",
  //     warehouse: "Warehouse B",
  //     variant: "Red",
  //   },
  //   {
  //     id: "wxp4w1sn",
  //     quantity: 4,
  //     type: "INITIAL STOCK",
  //     product: "Karen Raymond",
  //     sku: "Autem minim et obcae",
  //     size: "Medium",
  //     notes: "-",
  //     createdBy: "System",
  //     email: "",
  //     createdAt: "12/25/2025 6:21:02 PM",
  //     warehouse: "Warehouse A",
  //     variant: "Blue",
  //   },
  // ];

  const getTypeColor = (type) => {
    switch (type) {
      case "DAMAGED":
        return "bg-gray-100 text-gray-700 border border-gray-300";
      case "PURCHASE":
        return "bg-green-50 text-green-700 border border-green-200";
      case "INITIAL_STOCK":
        return "bg-blue-50 text-blue-700 border border-blue-200";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}

        <div className="flex justify-between items-center flex-col md:flex-row">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {product?.name} - Inventory
            </h1>
            <p className="text-gray-600">
              Track and manage your inventory entries
            </p>
          </div>
          <div className="mb-8">
            <InventoryForm
              variants={variants}
              product={product}
              warehouses={warehouses}
              trigger={
                <Button>
                  <Plus />
                  Udate Inventory
                </Button>
              }
            />
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="w-full lg:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Warehouse className="w-4 h-4 inline mr-2" />
                Warehouse
              </label>
              <select
                value={warehouseId}
                onChange={(e) => setWarehouseId(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
              >
                <option value="">All Warehouses</option>

                {warehouses?.map((warehouse) => (
                  <option key={warehouse._id} value={warehouse._id}>
                    {warehouse.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-full lg:w-64">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Tag className="w-4 h-4 inline mr-2" />
                Variant
              </label>
              <select
                value={variantId}
                onChange={(e) => setVariantId(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white transition-all"
              >
                <option value="">All Variants</option>
                {variants?.map((variant) => (
                  <option key={variant._id} value={variant._id}>
                    {variant.sku}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-purple-50 rounded-xl">
                <Layers className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {summary?.totalEntries}
            </div>
            <div className="text-sm font-medium text-gray-600">
              Total Entries
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-50 rounded-xl">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-green-600 mb-1">
              {summary?.stockInEntries}
            </div>
            <div className="text-sm font-medium text-gray-600">Stock In</div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-red-50 rounded-xl">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-red-600 mb-1">
              {summary?.stockOutEntries}
            </div>
            <div className="text-sm font-medium text-gray-600">Stock Out</div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-200 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-blue-50 rounded-xl">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">
              {summary?.netQuantity}
            </div>
            <div className="text-sm font-medium text-gray-600">
              Net Quantity
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200 grid md:grid-cols-2 items-center">
            <div className="">
              <h2 className="text-xl font-bold text-gray-900">
                Inventory Entries
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Showing {entries?.length || 0} of {summary?.totalEntries || 0}{" "}
                entries
              </p>
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Search className="w-4 h-4 inline mr-2" />
                Search
              </label>
              <input
                type="text"
                placeholder="Search by product, SKU, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    ID
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Qty
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Type
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Variant
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Warehouse
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Notes
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Created By
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200">
                {entries?.map((entry) => (
                  <tr
                    key={entry._id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-sm font-mono text-gray-900">
                      {entry._id.slice(-6)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`font-bold ${
                          entry.operationType === "IN"
                            ? "text-green-600"
                            : "text-red-600"
                        }`}
                      >
                        {entry.operationType === "IN" ? "+" : "-"}
                        {entry.quantity}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 text-xs font-semibold rounded-lg ${getTypeColor(
                          entry.type
                        )}`}
                      >
                        {entry.type}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">
                        {entry.variant?.sku}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-700">
                      {entry.warehouse?.name}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {entry.notes || "-"}
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {entry.createdBy?.username}
                    </td>

                    <td className="px-6 py-4 text-sm text-gray-600">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryPage;
