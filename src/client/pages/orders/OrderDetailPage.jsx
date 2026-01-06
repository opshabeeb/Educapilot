import React, { useState, useRef } from "react";
import {
  ArrowLeft,
  MapPin,
  Edit,
  Copy,
  CopyCheck,
  Info,
  User,
  Download,
} from "lucide-react";
import { fetchOrderById } from "../../data/orders";
import { useNavigate, useParams } from "react-router-dom";
import ChangeStatusForm from "./components/ChangeStatusForm";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import InvoiceTemplate from "@/components/invoice/InvoiceTemplate";
import { useInvoiceDownload } from "@/hooks/useInvoiceDownload";

const OrderDetailPage = () => {
  const [copied, setCopied] = useState(false);
  const { id } = useParams();
  const { data: order, isLoading, refetch } = fetchOrderById(id);
  const navigate = useNavigate();
  const invoiceRef = useRef();
  const { downloadInvoice, isGenerating } = useInvoiceDownload();

  const formatDate = (date) => {
    return new Date(date).toLocaleString("en-US", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const getStatusColor = (status) => {
    const colors = {
      PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
      CONFIRMED: "bg-purple-100 text-purple-800 border-purple-200",
      PROCESSING: "bg-yellow-100 text-yellow-800 border-yellow-200",
      PACKED: "bg-blue-100 text-blue-800 border-blue-200",
      SHIPPED: "bg-cyan-100 text-cyan-800 border-cyan-200",
      OUT_FOR_DELIVERY: "bg-indigo-100 text-indigo-800 border-indigo-200",
      DELIVERED: "bg-green-100 text-green-800 border-green-200",
      CANCELLED: "bg-red-100 text-red-800 border-red-200",
      RETURNED: "bg-gray-100 text-gray-800 border-gray-200",
      REFUNDED: "bg-pink-100 text-pink-800 border-pink-200",
    };
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const getPaymentBadge = (status) => {
    const paymentConfig = {
      PENDING: "bg-yellow-50 text-yellow-700 border-yellow-200",
      PAID: "bg-green-50 text-green-700 border-green-200",
      FAILED: "bg-red-50 text-red-700 border-red-200",
      REFUNDED: "bg-purple-50 text-purple-700 border-purple-200",
    };

    return (
      <span
        className={`px-2 py-0.5 rounded border text-xs font-medium ${
          paymentConfig[status] || "bg-gray-50 text-gray-700 border-gray-200"
        }`}
      >
        {status}
      </span>
    );
  };

  const getStatusIcon = (status) => {
    const icons = {
      PENDING: "⏱️",
      CONFIRMED: "📦",
      PROCESSING: "📦",
      PACKED: "📦",
      SHIPPED: "🚚",
      OUT_FOR_DELIVERY: "🚚",
      DELIVERED: "✅",
      CANCELLED: "❌",
      RETURNED: "↩️",
      REFUNDED: "💰",
    };
    return icons[status] || "📦";
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success("Order Id copied successfully");

    setCopied(true);

    setTimeout(() => {
      setCopied(false);
    }, 1500);
  };

  const handleDownloadInvoice = () => {
    downloadInvoice(invoiceRef, order.orderNumber);
  };

  if (isLoading) {
    return <div className="text-center py-4">Loading...</div>;
  }

  if (order) {
    return (
      <div className="min-h-screen bg-gray-100 p-6">
        <div className="max-w-7xl mx-auto">
          {/* Hidden Invoice Template */}
          <div className="hidden">
            <InvoiceTemplate ref={invoiceRef} order={order} />
          </div>

          {/* Header */}
          <div className="bg-gray-200 rounded-lg p-4 mb-6 flex items-center justify-between">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-gray-900 font-semibold hover:text-gray-700"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </button>

            <ChangeStatusForm
              onSuccess={() => refetch()}
              order={order}
              trigger={
                <button className="px-6 py-2.5 bg-teal-600 text-white rounded-lg hover:bg-teal-700 flex items-center gap-2 font-semibold transition-colors">
                  <Edit className="w-5 h-5" />
                  Update Status
                </button>
              }
            />
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 mb-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                  <Info className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Order Summary
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-lg border border-gray-200">
                  <span className="text-sm font-semibold text-gray-700">
                    {order.orderNumber}
                  </span>
                  <button
                    onClick={() => copyToClipboard(order.orderNumber)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    {copied ? (
                      <CopyCheck className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <span
                  className={`px-4 py-2 rounded-lg border font-semibold ${getStatusColor(
                    order.orderStatus
                  )}`}
                >
                  {order.orderStatus}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
              <div className="md:col-span-2">
                <div className="text-sm text-gray-600 mb-1">Order Date</div>
                <div className="text-base font-semibold text-gray-900">
                  {formatDate(order.createdAt)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Total Amount</div>
                <div className="text-base font-semibold text-gray-900">
                  {formatCurrency(order.pricing.totalAmount)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Discount</div>
                <div className="text-base font-semibold text-green-600">
                  {formatCurrency(order.pricing.discount)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Tax</div>
                <div className="text-base font-semibold text-blue-600">
                  {formatCurrency(order.pricing.tax)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Payment</div>
                <div className="text-base font-semibold text-blue-600">
                  {getPaymentBadge(order?.payment.status)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Customer */}
              <div className="border border-gray-200 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Customer
                </h3>
                <div className="space-y-2">
                  <div className="font-semibold text-gray-900">
                    {order.customer.name}
                  </div>
                  <div className="text-sm text-gray-600">
                    {order.customer.email}
                  </div>
                </div>
              </div>

              {/* Shipping Address */}
              <div className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <h3 className="text-sm font-semibold text-gray-900">
                    Shipping Address
                  </h3>
                </div>
                <div className="text-sm text-gray-900 space-y-1">
                  <div className="font-semibold">
                    {order.shippingAddress.name}
                  </div>
                  <div>{order.shippingAddress.addressLine1}</div>
                  <div>{order.shippingAddress.addressLine2}</div>
                  <div>
                    {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                    {order.shippingAddress.pincode}
                  </div>
                  <div>{order.shippingAddress.country}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Ordered Items */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
            <div className="p-6 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900">Ordered Items</h2>
              <Button
                onClick={handleDownloadInvoice}
                disabled={isGenerating}
                className="flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                {isGenerating ? "Generating..." : "Download Invoice"}
              </Button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Product
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      SKU
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Warehouse
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Price
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Quantity
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase">
                      Subtotal
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {order.items.map((item, index) => (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={item.product.main_image}
                            alt={item.productName}
                            className="w-14 h-14 rounded-lg object-cover bg-gray-100 border border-gray-200"
                          />
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              {item.productName}
                            </div>
                            <div className="text-xs text-gray-500">
                              {item.variantAttributes
                                .map((attr) => `${attr.key}: ${attr.value}`)
                                .join(", ")}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.variantSku}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {item.warehouse.name}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-900">
                        {item.quantity}
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-t border-gray-200 bg-gray-50 p-6">
              <div className="max-w-sm ml-auto space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(order.pricing.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping Charge</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(order.pricing.shippingCharge)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(order.pricing.tax)}
                  </span>
                </div>
                {order.pricing.discount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-green-600">Discount</span>
                    <span className="font-semibold text-green-600">
                      -{formatCurrency(order.pricing.discount)}
                    </span>
                  </div>
                )}
                <div className="pt-3 border-t border-gray-300">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">
                      Total Amount
                    </span>
                    <span className="text-2xl font-bold text-gray-900">
                      {formatCurrency(order.pricing.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Order Status Timeline */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-8">
              Order Status Timeline
            </h2>

            <div className="relative">
              {order.statusHistory.length > 0 ? (
                <div className="space-y-0">
                  {order.statusHistory.map((history, index) => {
                    const isLast = index === order.statusHistory.length - 1;

                    return (
                      <div key={index} className="relative">
                        <div className="flex gap-4">
                          {/* Timeline Line */}
                          <div className="flex flex-col items-center">
                            <div className="w-12 h-12 bg-white border-2 border-blue-500 rounded-xl flex items-center justify-center text-xl shadow-sm">
                              {getStatusIcon(history.status)}
                            </div>
                            {!isLast && (
                              <div className="w-0.5 h-full bg-gray-200 my-2 flex-1 min-h-[40px]"></div>
                            )}
                          </div>

                          {/* Content */}
                          <div
                            className={`flex-1 ${!isLast ? "pb-8" : "pb-4"}`}
                          >
                            <div className="flex items-center gap-3 mb-2">
                              <span
                                className={`px-3 py-1.5 rounded-lg border font-semibold text-sm ${getStatusColor(
                                  history.status
                                )}`}
                              >
                                {history.status}
                              </span>
                              {index === order.statusHistory.length - 1 && (
                                <span className="text-xs text-gray-500 bg-blue-50 px-2 py-1 rounded">
                                  Current
                                </span>
                              )}
                            </div>

                            <div className="space-y-1.5">
                              <div className="text-sm text-gray-600">
                                {formatDate(history.timestamp)}
                              </div>
                              {history.updatedBy && (
                                <div className="flex items-center gap-1.5 text-sm text-gray-600">
                                  <User className="w-3.5 h-3.5" />
                                  {history.updatedBy.username}
                                </div>
                              )}
                              {history.notes && (
                                <div className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded-lg border border-gray-200 mt-2">
                                  {history.notes}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-gray-500">
                  No status history available
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
};

export default OrderDetailPage;
