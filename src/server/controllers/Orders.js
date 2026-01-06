import Address from "../modals/Address.js";
import Order from "../modals/Order.js";
import Varients from "../modals/Varients.js";
import InventoryEntry from "../modals/Inventory.js";

export const createOrder = async (req, res) => {
  try {
    const {
      customer,
      items, // [{ variant, quantity, warehouse }]
      shippingAddressId, // Reference to saved address
      billingAddressId,
      paymentMethod,
      customerNotes,
      shippingCharge = 0,
      tax = 0,
      discount = 0,
    } = req.body;

    // Validate customer
    if (!customer) {
      throw new Error("Customer is required");
    }

    // Fetch shipping address
    let shippingAddress;
    if (shippingAddressId) {
      const address = await Address.findById(shippingAddressId);
      if (!address) {
        return res.status(404).json({ message: "address not found" });
      }
      console.log("ppppppppp", address.phone);
      shippingAddress = {
        name: address.fullName,
        phone: address.phone,
        email: address.email || "",
        addressLine1: address.addressLine1 || "",
        addressLine2: address.street || "",
        city: address.city,
        state: address.state,
        pincode: address.zipCode,
        country: address.country,
      };
    } else if (req.body.shippingAddress) {
      shippingAddress = req.body.shippingAddress;
    } else {
      return res.status(404).json({ message: "Shipping address is required" });
    }

    // Fetch billing address (optional, defaults to shipping)
    let billingAddress = shippingAddress;
    if (billingAddressId && billingAddressId !== shippingAddressId) {
      const address = await Address.findById(billingAddressId);
      if (address) {
        billingAddress = {
          name: address.fullName,
          phone: address.phone,
          email: address.email || "",
          addressLine1: address.addressLine1,
          addressLine2: address.street,
          city: address.city,
          state: address.state,
          pincode: address.zipCode,
          country: address.country,
        };
      }
    }

    // Validate and calculate order
    let subtotal = 0;
    const orderItems = [];

    for (const item of items) {
      // Fetch variant with product details
      const variant = await Varients.findById(item.variant).populate("product");

      if (!variant || !variant.isActive) {
        throw new Error(`Variant ${item.variant} not found or inactive`);
      }

      // Check stock in specified warehouse
      const warehouseStock = variant.stock.find(
        (s) => s.warehouse.toString() === item.warehouse
      );

      if (!warehouseStock || warehouseStock.stock < item.quantity) {
        throw new Error(
          `Insufficient stock for ${variant.product.name} (${variant.sku})`
        );
      }

      const itemSubtotal = variant.price * item.quantity;
      subtotal += itemSubtotal;

      orderItems.push({
        product: variant.product._id,
        variant: variant._id,
        productName: variant.product.name,
        variantSku: variant.sku,
        variantAttributes: variant.attributes,
        quantity: item.quantity,
        price: variant.price,
        subtotal: itemSubtotal,
        warehouse: item.warehouse,
      });

      // Reduce stock
      const stockIndex = variant.stock.findIndex(
        (s) => s.warehouse.toString() === item.warehouse
      );
      variant.stock[stockIndex].stock -= item.quantity;
      await variant.save();

      // Create inventory entry
      await InventoryEntry.create([
        {
          variant: variant._id,
          warehouse: item.warehouse,
          type: "SALE",
          operationType: "OUT",
          quantity: item.quantity,
          notes: `Order sale`,
          createdBy: req.user?._id || customer,
          referenceModel: "Order",
        },
      ]);
    }

    const totalAmount = subtotal + shippingCharge + tax - discount;

    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");

    const count = await Order.countDocuments({
      createdAt: {
        $gte: new Date(year, date.getMonth(), 1),
        $lt: new Date(year, date.getMonth() + 1, 1),
      },
    });
    const orderNumber = `ORD${year}${month}${String(count + 1).padStart(
      5,
      "0"
    )}`;

    // Create order
    const order = await Order.create({
      customer,
      orderNumber,
      items: orderItems,
      shippingAddress,
      billingAddress,
      payment: {
        method: paymentMethod,
        status: paymentMethod === "COD" ? "PENDING" : "PENDING",
      },
      pricing: {
        subtotal,
        shippingCharge,
        tax,
        discount,
        totalAmount,
      },
      notes: {
        customer: customerNotes || "",
      },
      createdBy: req.user?._id,
    });

    // Populate and return
    const populatedOrder = await Order.findById(order._id)
      .populate("customer", "name email phone")
      .populate("items.product", "name slug main_image")
      .populate("items.variant", "sku attributes");

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: populatedOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      paymentStatus,
      customer,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
      startDate,
      endDate,
    } = req.query;

    const query = { isActive: true };

    // Filters
    if (status) query.orderStatus = status;
    if (paymentStatus) query["payment.status"] = paymentStatus;
    if (customer) query.customer = customer;

    if (search) {
      query.$or = [
        { orderNumber: { $regex: search, $options: "i" } },
        { "shippingAddress.name": { $regex: search, $options: "i" } },
        { "shippingAddress.phone": { $regex: search, $options: "i" } },
      ];
    }

    // Date range filter
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

    const [orders, total] = await Promise.all([
      Order.find(query)
        .populate("customer", "name email phone")
        .populate("assignedTo", "username")
        .populate("items.product", "name main_image")
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Order.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get orders error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch orders",
    });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("customer", "name email phone")
      .populate("items.product", "name slug main_image")
      .populate("items.variant", "sku price attributes")
      .populate("items.warehouse", "name address")
      .populate("assignedTo", "username role")
      .populate("statusHistory.updatedBy", "username")
      .populate("createdBy", "username");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch order",
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes, trackingNumber, carrier, estimatedDeliveryDate } =
      req.body;

    const order = await Order.findById(id);
    if (!order) {
      throw new Error("Order not found");
    }

    // Validate status transition
    const validTransitions = {
      PENDING: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["PROCESSING", "CANCELLED"],
      PROCESSING: ["PACKED", "CANCELLED"],
      PACKED: ["SHIPPED", "CANCELLED"],
      SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED"],
      OUT_FOR_DELIVERY: ["DELIVERED"],
      DELIVERED: ["RETURNED"],
      CANCELLED: [],
      REFUNDED: [],
      RETURNED: ["REFUNDED"],
    };

    if (!validTransitions[order.orderStatus]?.includes(status)) {
      throw new Error(
        `Cannot transition from ${order.orderStatus} to ${status}`
      );
    }

    // Handle cancellation - restore stock
    if (status === "CANCELLED" && order.orderStatus !== "CANCELLED") {
      for (const item of order.items) {
        const variant = await Varients.findById(item.variant);

        if (variant) {
          const stockIndex = variant.stock.findIndex(
            (s) => s.warehouse.toString() === item.warehouse.toString()
          );

          if (stockIndex !== -1) {
            variant.stock[stockIndex].stock += item.quantity;
            await variant.save();

            // Create inventory entry
            await InventoryEntry.create({
              variant: item.variant,
              warehouse: item.warehouse,
              type: "RETURN",
              operationType: "IN",
              quantity: item.quantity,
              notes: `Order cancelled - stock restored`,
              createdBy: req.user._id,
              referenceId: order._id,
              referenceModel: "Order",
            });
          }
        }
      }

      order.cancellation = {
        reason: notes || "Cancelled by admin",
        cancelledBy: req.user._id,
        cancelledByModel: "Admin",
        cancelledAt: new Date(),
      };
    }

    // Update status
    order.orderStatus = status;
    order.updatedBy = req.user._id; // For status history

    // Update shipping info if shipped
    if (status === "SHIPPED") {
      order.shipping = {
        trackingNumber: trackingNumber || order.shipping?.trackingNumber,
        carrier: carrier || order.shipping?.carrier,
        estimatedDeliveryDate:
          estimatedDeliveryDate || order.shipping?.estimatedDeliveryDate,
        shippedAt: new Date(),
      };
    }

    // Update delivered date and payment
    if (status === "DELIVERED") {
      order.shipping = {
        ...order.shipping,
        deliveredAt: new Date(),
      };

      if (order.payment.method === "COD") {
        order.payment.status = "PAID";
        order.payment.paidAt = new Date();
      }
    }

    // Handle refund
    if (status === "REFUNDED") {
      order.payment.status = "REFUNDED";
      order.payment.refundedAt = new Date();
    }

    order.statusHistory.push({
      status,
      timestamp: new Date(),
      updatedBy: req.user._id,
      notes: notes || null,
    });

    await order.save();

    const updatedOrder = await Order.findById(id)
      .populate("customer", "name email")
      .populate("statusHistory.updatedBy", "username");

    res.json({
      success: true,
      message: `Order status updated to ${status}`,
      data: updatedOrder,
    });
  } catch (error) {
    console.error("Update status error:", error);
    res.status(400).json({
      success: false,
      message: error.message || "Failed to update order status",
    });
  }
};

export const getCustomerOrders = async (req, res) => {
  try {
    const { customerId } = req.params;
    const { page = 1, limit = 10, status } = req.query;

    const query = {
      customer: customerId,
      isActive: true,
    };

    if (status) query.orderStatus = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const orders = await Order.find(query)
      .populate("items.product", "name main_image")
      .populate("items.variant", "sku attributes")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await Order.countDocuments(query);
    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get customer orders error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch customer orders",
    });
  }
};
