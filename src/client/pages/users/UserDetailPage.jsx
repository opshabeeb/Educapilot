import React, { useState } from "react";
import {
  ArrowLeft,
  Mail,
  Calendar,
  Shield,
  MapPin,
  Package,
  Phone,
  Edit2,
  Trash2,
  Plus,
  CreditCard,
  Eye,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { fetchUserbyId } from "../../data/users";
import { useFetchAddressWithUserId } from "../../data/address";
import UserForm from "./components/UserForm";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { oFetch } from "../../lib/ofetch";
import AddressForm from "./components/AddressForm";
import { fetchOrdersByCustomer } from "../../data/orders";

const UserDetailPage = () => {
  const [activeTab, setActiveTab] = useState("addresses");
  const { id } = useParams();
  const { data: user, refetch } = fetchUserbyId(id);
  const { data: addresses } = useFetchAddressWithUserId(id);
  const { data: allOrders } = fetchOrdersByCustomer(id);
  const currentStatus = user?.status;

  const orders = allOrders?.data;
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-100 text-green-800";
      case "restricted":
        return "bg-red-100 text-red-800";
      case "delivered":
        return "bg-green-100 text-green-800";
      case "shipped":
        return "bg-blue-100 text-blue-800";
      case "processing":
        return "bg-yellow-100 text-yellow-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const totalSpent = orders?.reduce((sum, order) => sum + order.total, 0);

  const mutation = useMutation({
    mutationFn: (id) => {
      const url = `/auth/toggle-status/${id}`;
      const method = "PUT";

      toast.loading("updating...", {
        id: "user-action",
      });

      return oFetch(url, {
        method,
      });
    },
    onSuccess: () => {
      toast.success("User updated", {
        id: "user-action",
      });
      refetch();
    },
    onError: (res) => {
      toast.error("Action failed", {
        id: "user-action",
        description: message,
      });
    },
  });
  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Link to={"/users"}>
            <button className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4">
              <ArrowLeft className="w-5 h-5" />
              Back to Users
            </button>
          </Link>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                User Details
              </h1>
              <p className="text-gray-600 mt-1">
                View and manage user information
              </p>
            </div>
            <div className="flex gap-3">
              <ConfirmDialog
                trigger={
                  <Button
                    variant={
                      currentStatus === "restricted" ? "default" : "destructive"
                    }
                  >
                    {currentStatus === "restricted"
                      ? "Activate User"
                      : "Restrict User"}
                  </Button>
                }
                title={
                  currentStatus === "restricted"
                    ? "Activate User"
                    : "Restrict User"
                }
                description={`Are you sure you want to ${
                  currentStatus === "restricted" ? "activate" : "restrict"
                } this user?`}
                confirmText={
                  currentStatus === "restricted" ? "Activate" : "Restrict"
                }
                cancelText="Cancel"
                onConfirm={() => mutation.mutate(user?._id)}
              />

              <UserForm
                user={user}
                trigger={
                  <Button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                    Edit User
                  </Button>
                }
              />
            </div>
          </div>
        </div>

        {/* User Info Card */}
        {user && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {user.name}
                    </h2>
                    <p className="text-gray-600">{user.email}</p>
                  </div>
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                      user.status
                    )}`}
                  >
                    {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-3 text-gray-700">
                    <Calendar className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Member Since</p>
                      <p className="font-medium">
                        {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <Package className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Total Orders</p>
                      <p className="font-medium">3</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-gray-700">
                    <CreditCard className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500">Total Spent</p>
                      <p className="font-medium">544</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex gap-8 px-6">
              {/* <button
                onClick={() => setActiveTab("overview")}
                className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === "overview"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Overview
              </button> */}
              <button
                onClick={() => setActiveTab("addresses")}
                className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === "addresses"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Addresses ({addresses?.length || 0})
              </button>
              <button
                onClick={() => setActiveTab("orders")}
                className={`py-4 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === "orders"
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700"
                }`}
              >
                Orders ({orders?.length})
              </button>
            </nav>
          </div>

          <div className="p-6">
            {/* Overview Tab */}
            {/* {activeTab === "overview" && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Account Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-start gap-3">
                      <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Email Address</p>
                        <p className="font-medium text-gray-900">
                          {user.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Authentication</p>
                        <p className="font-medium text-gray-900">
                          {user.googleId ? "Google Login" : "Email & Password"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Quick Stats
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-1">
                        Active Orders
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {
                          orders.filter(
                            (o) =>
                              o.status === "processing" ||
                              o.status === "shipped"
                          ).length
                        }
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-1">
                        Completed Orders
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {orders.filter((o) => o.status === "delivered").length}
                      </p>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <p className="text-sm text-gray-600 mb-1">
                        Saved Addresses
                      </p>
                      <p className="text-2xl font-bold text-gray-900">
                        {addresses.length}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )} */}

            {/* Addresses Tab */}
            {activeTab === "addresses" && (
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Saved Addresses
                  </h3>
                  <AddressForm
                    userId={user?._id}
                    trigger={
                      <Button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                        <Plus className="w-4 h-4" />
                        Add Address
                      </Button>
                    }
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {addresses &&
                    addresses?.map((address) => (
                      <div
                        key={address._id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-gray-400" />
                            <span
                              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                                address.addressType === "home"
                                  ? "bg-blue-100 text-blue-800"
                                  : address.addressType === "shipping"
                                  ? "bg-green-100 text-green-800"
                                  : "bg-purple-100 text-purple-800"
                              }`}
                            >
                              {address.addressType.charAt(0).toUpperCase() +
                                address.addressType.slice(1)}
                            </span>
                            {address.isDefault && (
                              <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 text-gray-700 font-medium">
                                Default
                              </span>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <AddressForm
                              address={address}
                              userId={user?._id}
                              trigger={
                                <button className="p-1 hover:bg-blue-50 rounded">
                                  <Edit2 className="w-4 h-4 text-blue-600" />
                                </button>
                              }
                            />
                            <button className="p-1 hover:bg-red-50 rounded">
                              <Trash2 className="w-4 h-4 text-red-600" />
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1 text-sm">
                          <p className="font-medium text-gray-900">
                            {address.fullName}
                          </p>
                          <p className="text-gray-600">{address.street}</p>
                          <p className="text-gray-600">
                            {address.city}, {address.state} {address.zipCode}
                          </p>
                          <p className="text-gray-600">{address.country}</p>
                          <div className="flex items-center gap-1 text-gray-600 mt-2">
                            <Phone className="w-4 h-4" />
                            <p>{address.phone}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Orders Tab */}
            {activeTab === "orders" && (
              <MyOrders
                orders={orders}
                formatDate={formatDate}
                getStatusColor={getStatusColor}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetailPage;

function MyOrders({ orders, formatDate, getStatusColor }) {
  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Order History</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-max">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                Order Number
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                Date
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                Items
              </th>
              <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase">
                Total
              </th>
              <th className="px-6 py-4 text-right text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {orders?.map((order) => (
              <tr key={order._id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  {order.orderNumber}
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {order.orderStatus}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-700">
                  {order.items?.map((item) => (
                    <div className="">
                      <span>{item.variant.sku}</span>
                      <br />
                    </div>
                  ))}
                </td>
                <td className="px-6 py-4 text-sm font-medium text-gray-900">
                  ${order.pricing.totalAmount.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-right">
                  <Link
                    to={`/orders/${order._id}`}
                    className="text-blue-600 hover:text-blue-700 text-sm font-medium"
                  >
                    <Eye />
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
