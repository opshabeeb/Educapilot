import React from "react";

const InvoiceTemplate = React.forwardRef(({ order }, ref) => {
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <div
      ref={ref}
      className="bg-white p-12 max-w-[210mm]"
      style={{ width: "210mm", minHeight: "297mm" }}
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-8 pb-6 border-b-2 border-gray-300">
        <div>
          <h1 className="text-5xl font-bold text-gray-900 mb-2">INVOICE</h1>
          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <span className="font-semibold">Invoice #:</span>{" "}
              {order.orderNumber}
            </p>
            <p>
              <span className="font-semibold">Invoice Date:</span>{" "}
              {formatDate(new Date())}
            </p>
            <p>
              <span className="font-semibold">Order Date:</span>{" "}
              {formatDate(order.createdAt)}
            </p>
          </div>
        </div>

        {/* Logo Placeholder - Replace with your actual logo */}
        <div className="text-right">
          <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-3xl font-bold rounded-lg shadow-lg mb-2">
            LOGO
          </div>
          <p className="text-xs text-gray-500">Your Company Name</p>
        </div>
      </div>

      {/* Bill To / Ship From */}
      <div className="grid grid-cols-2 gap-8 mb-8">
        <div>
          <h3 className="font-bold text-gray-900 text-lg mb-3 pb-2 border-b border-gray-300">
            Bill To:
          </h3>
          <div className="text-sm text-gray-700 space-y-1">
            <p className="font-semibold text-base">
              {order.shippingAddress.name}
            </p>
            <p>{order.shippingAddress.addressLine1}</p>
            <p>{order.shippingAddress.addressLine2}</p>
            <p>
              {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
              {order.shippingAddress.pincode}
            </p>
            <p>{order.shippingAddress.country}</p>
            {order.shippingAddress.phone && (
              <p>Phone: {order.shippingAddress.phone}</p>
            )}
            {order.customer.email && <p>Email: {order.customer.email}</p>}
          </div>
        </div>

        <div>
          <h3 className="font-bold text-gray-900 text-lg mb-3 pb-2 border-b border-gray-300">
            Ship From:
          </h3>
          <div className="text-sm text-gray-700 space-y-1">
            <p className="font-semibold text-base">Your Company Name</p>
            <p>123 Business Street</p>
            <p>Business District</p>
            <p>City, State - 123456</p>
            <p>India</p>
            <p>Email: support@yourcompany.com</p>
            <p>Phone: 1-800-YOUR-COMP</p>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="mb-8">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-800 text-white">
              <th className="text-left p-3 text-sm font-semibold border border-gray-700">
                SKU
              </th>
              <th className="text-left p-3 text-sm font-semibold border border-gray-700">
                Item
              </th>
              <th className="text-center p-3 text-sm font-semibold border border-gray-700">
                Qty
              </th>
              <th className="text-right p-3 text-sm font-semibold border border-gray-700">
                Unit Price
              </th>
              <th className="text-right p-3 text-sm font-semibold border border-gray-700">
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item, index) => (
              <tr key={index} className="border-b border-gray-300">
                <td className="p-3 text-sm text-gray-700 border-l border-r border-gray-300">
                  <div className="font-mono text-xs">{item.variantSku}</div>
                </td>
                <td className="p-3 text-sm text-gray-700 border-r border-gray-300">
                  <div className="font-semibold">{item.productName}</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {item.variantAttributes.map((attr, i) => (
                      <span key={i}>
                        {attr.key}: {attr.value}
                        {i < item.variantAttributes.length - 1 ? ", " : ""}
                      </span>
                    ))}
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Warehouse: {item.warehouse.name}
                  </div>
                </td>
                <td className="p-3 text-center text-sm text-gray-700 border-r border-gray-300">
                  {item.quantity}
                </td>
                <td className="p-3 text-right text-sm text-gray-700 border-r border-gray-300">
                  {formatCurrency(item.price)}
                </td>
                <td className="p-3 text-right text-sm font-semibold text-gray-900 border-r border-gray-300">
                  {formatCurrency(item.subtotal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex justify-end mb-8">
        <div className="w-80">
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm py-2 border-b border-gray-200">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(order.pricing.subtotal)}
              </span>
            </div>
            <div className="flex justify-between text-sm py-2 border-b border-gray-200">
              <span className="text-gray-600">Shipping Charge:</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(order.pricing.shippingCharge)}
              </span>
            </div>
            <div className="flex justify-between text-sm py-2 border-b border-gray-200">
              <span className="text-gray-600">Tax:</span>
              <span className="font-semibold text-gray-900">
                {formatCurrency(order.pricing.tax)}
              </span>
            </div>
            {order.pricing.discount > 0 && (
              <div className="flex justify-between text-sm py-2 border-b border-gray-200">
                <span className="text-green-600">Discount:</span>
                <span className="font-semibold text-green-600">
                  -{formatCurrency(order.pricing.discount)}
                </span>
              </div>
            )}
          </div>

          <div className="flex justify-between items-center py-3 border-t-2 border-gray-800 bg-gray-50 px-4 rounded">
            <span className="text-lg font-bold text-gray-900">
              Total Amount:
            </span>
            <span className="text-2xl font-bold text-gray-900">
              {formatCurrency(order.pricing.totalAmount)}
            </span>
          </div>
        </div>
      </div>

      {/* Payment Info */}
      <div className="mb-8 p-4 bg-gray-50 rounded border border-gray-200">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="font-semibold text-gray-700">Payment Method:</span>
            <span className="ml-2 text-gray-900">{order.payment.method}</span>
          </div>
          <div>
            <span className="font-semibold text-gray-700">Payment Status:</span>
            <span className="ml-2 text-gray-900">{order.payment.status}</span>
          </div>
        </div>
      </div>

      {/* Notes */}
      {order.notes?.customer && (
        <div className="mb-8 p-4 bg-yellow-50 rounded border border-yellow-200">
          <p className="text-sm font-semibold text-gray-700 mb-1">
            Customer Notes:
          </p>
          <p className="text-sm text-gray-600">{order.notes.customer}</p>
        </div>
      )}

      {/* Footer */}
      <div className="text-center pt-8 border-t-2 border-gray-300">
        <p className="text-lg font-semibold text-gray-700 mb-2">
          Thank you for your business!
        </p>
        <p className="text-xs text-gray-500">
          This is a computer-generated invoice and does not require a signature.
        </p>
      </div>
    </div>
  );
});

InvoiceTemplate.displayName = "InvoiceTemplate";

export default InvoiceTemplate;
