import Varients from "../modals/Varients.js";
import InventoryEntry from "../modals/Inventory.js";
import mongoose from "mongoose";

export const createInventoryEntry = async (req, res) => {
  try {
    const { variantId, warehouseId, operation, type, quantity, notes } =
      req.body;

    // Validate required fields
    if (!variantId || !warehouseId || !operation || !type || !quantity) {
      return res
        .status(400)
        .json({ success: false, message: "Missing required fields" });
    }

    if (quantity <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Quantity must be greater than 0" });
    }

    const variant = await Varients.findById(variantId);
    if (!variant)
      return res
        .status(404)
        .json({ success: false, message: "Variant not found" });

    // Find warehouse stock
    let warehouseStock = variant.stock.find(
      (s) => s.warehouse.toString() === warehouseId
    );
    console.log("ws", warehouseStock);
    // If warehouse doesn't exist
    if (!warehouseStock) {
      if (operation === "IN") {
        warehouseStock = { warehouse: warehouseId, stock: 0 };
        variant.stock.push(warehouseStock);
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Cannot perform OUT operation: Warehouse stock does not exist",
        });
      }
    }

    // Prevent negative stock for OUT
    if (operation === "OUT" && warehouseStock.stock < quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock. Available: ${warehouseStock.stock}, Requested: ${quantity}`,
      });
    }

    // Update stock
    if (operation === "IN") warehouseStock.stock += quantity;
    if (operation === "OUT") warehouseStock.stock -= quantity;

    await variant.save();

    // Create inventory log
    const entry = await InventoryEntry.create({
      variant: variant._id,
      warehouse: warehouseId,
      operationType: operation,
      type,
      quantity,
      notes: notes || "",
      createdBy: req.user?._id || null,
    });

    await entry.populate([
      { path: "variant", select: "sku name" },
      { path: "warehouse", select: "name" },
      { path: "createdBy", select: "username email" },
    ]);

    res.status(201).json({
      success: true,
      message: "Inventory updated successfully",
      data: entry,
    });
  } catch (error) {
    console.error("Inventory Error:", error);
    res
      .status(500)
      .json({ success: false, message: error.message || "Server error" });
  }
};

// Get inventory entries with advanced filtering
export const getInventoryEntries = async (req, res) => {
  try {
    const {
      productId,
      variantId,
      warehouseId,
      search,
      type,
      operationType,
      startDate,
      endDate,
      page = 1,
      limit = 50,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    // Build filter query
    const filter = {};

    if (productId) {
      // If filtering by product, get all variants of that product
      const variants = await Varients.find({ product: productId }).select(
        "_id"
      );
      filter.variant = { $in: variants.map((v) => v._id) };
    }

    if (variantId) {
      filter.variant = variantId;
    }

    if (warehouseId) {
      filter.warehouse = warehouseId;
    }

    if (type) {
      filter.type = type;
    }

    if (operationType) {
      filter.operationType = operationType;
    }

    // Date range filter
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        filter.createdAt.$lte = new Date(endDate);
      }
    }

    // 🔍 SEARCH LOGIC
    if (search) {
      const regex = new RegExp(search, "i");

      // Find matching variants by SKU
      const matchedVariants = await Varients.find({
        sku: { $regex: regex },
      }).select("_id");

      filter.$or = [
        { variant: { $in: matchedVariants.map((v) => v._id) } },
        { type: { $regex: regex } },
        { operationType: { $regex: regex } },
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === "desc" ? -1 : 1 };

    // Get total count for pagination
    const totalCount = await InventoryEntry.countDocuments(filter);

    // Fetch entries with population
    const entries = await InventoryEntry.find(filter)
      .populate("variant", "sku name product")
      .populate({
        path: "variant",
        populate: { path: "product", select: "name" },
      })
      .populate("warehouse", "name location")
      .populate("createdBy", "username email")
      .sort(sortOptions)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: entries,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(totalCount / parseInt(limit)),
        totalItems: totalCount,
        itemsPerPage: parseInt(limit),
      },
      filters: {
        productId,
        variantId,
        warehouseId,
        type,
        operationType,
        startDate,
        endDate,
      },
    });
  } catch (error) {
    console.error("Get Inventory Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch inventory entries",
    });
  }
};

// Get inventory summary with filtering
export const getInventorySummary = async (req, res) => {
  try {
    const { productId, variantId, warehouseId, startDate, endDate } = req.query;
    console.log("product", productId);
    // Build match filter
    const matchFilter = {};

    if (productId) {
      const variants = await Varients.find({ product: productId }).select(
        "_id"
      );
      matchFilter.variant = { $in: variants.map((v) => v._id) };
    }

    if (variantId) {
      matchFilter.variant = new mongoose.Types.ObjectId(variantId);
    }

    if (warehouseId) {
      matchFilter.warehouse = new mongoose.Types.ObjectId(warehouseId);
    }

    if (startDate || endDate) {
      matchFilter.createdAt = {};
      if (startDate) {
        matchFilter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        matchFilter.createdAt.$lte = new Date(endDate);
      }
    }

    // Aggregate summary
    const summary = await InventoryEntry.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$operationType",
          totalQuantity: { $sum: "$quantity" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Aggregate by type
    const byType = await InventoryEntry.aggregate([
      { $match: matchFilter },
      {
        $group: {
          _id: "$type",
          totalQuantity: { $sum: "$quantity" },
          count: { $sum: 1 },
        },
      },
    ]);

    // Aggregate by warehouse (if no specific warehouse selected)
    let byWarehouse = [];
    if (!warehouseId) {
      byWarehouse = await InventoryEntry.aggregate([
        { $match: matchFilter },
        {
          $group: {
            _id: "$warehouse",
            stockIn: {
              $sum: {
                $cond: [{ $eq: ["$operationType", "IN"] }, "$quantity", 0],
              },
            },
            stockOut: {
              $sum: {
                $cond: [{ $eq: ["$operationType", "OUT"] }, "$quantity", 0],
              },
            },
          },
        },
        {
          $lookup: {
            from: "warehouses",
            localField: "_id",
            foreignField: "_id",
            as: "warehouse",
          },
        },
        {
          $unwind: "$warehouse",
        },
        {
          $project: {
            warehouseId: "$_id",
            warehouseName: "$warehouse.name",
            stockIn: 1,
            stockOut: 1,
            netStock: { $subtract: ["$stockIn", "$stockOut"] },
          },
        },
      ]);
    }

    let stockInCount = 0;
    let stockOutCount = 0;
    let stockInQty = 0;
    let stockOutQty = 0;

    summary.forEach((item) => {
      if (item._id === "IN") {
        stockInCount = item.count;
        stockInQty = item.totalQuantity;
      }
      if (item._id === "OUT") {
        stockOutCount = item.count;
        stockOutQty = item.totalQuantity;
      }
    });

    res.json({
      success: true,
      summary: {
        totalEntries: stockInCount + stockOutCount,
        stockInEntries: stockInCount,
        stockOutEntries: stockOutCount,
        totalStockIn: stockInQty,
        totalStockOut: stockOutQty,
        netQuantity: stockInQty - stockOutQty,
      },
      byType: byType.map((item) => ({
        type: item._id,
        quantity: item.totalQuantity,
        count: item.count,
      })),
      byWarehouse,
    });
  } catch (error) {
    console.error("Summary Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load summary",
    });
  }
};

// Get current stock levels across warehouses
export const getCurrentStockLevels = async (req, res) => {
  try {
    const { productId, variantId, warehouseId } = req.query;

    const filter = {};
    if (productId) {
      filter.product = productId;
    }
    if (variantId) {
      filter._id = variantId;
    }

    const variants = await Varients.find(filter)
      .populate("product", "name")
      .populate("stock.warehouse", "name location");

    // Format response
    const stockLevels = variants.flatMap((variant) =>
      variant.stock
        .filter(
          (s) => !warehouseId || s.warehouse._id.toString() === warehouseId
        )
        .map((s) => ({
          variantId: variant._id,
          variantName: variant.name,
          variantSku: variant.sku,
          productName: variant.product?.name,
          warehouseId: s.warehouse._id,
          warehouseName: s.warehouse.name,
          warehouseLocation: s.warehouse.location,
          stock: s.stock,
        }))
    );

    res.json({
      success: true,
      data: stockLevels,
      totalVariants: variants.length,
    });
  } catch (error) {
    console.error("Stock Levels Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch stock levels",
    });
  }
};

// Get low stock alerts
export const getLowStockAlerts = async (req, res) => {
  try {
    const { threshold = 10, warehouseId } = req.query;

    const filter = {
      "stock.stock": { $lte: parseInt(threshold) },
    };

    const variants = await Varients.find(filter)
      .populate("product", "name")
      .populate("stock.warehouse", "name");

    const alerts = variants.flatMap((variant) =>
      variant.stock
        .filter(
          (s) =>
            s.stock <= parseInt(threshold) &&
            (!warehouseId || s.warehouse._id.toString() === warehouseId)
        )
        .map((s) => ({
          variantId: variant._id,
          variantName: variant.name,
          variantSku: variant.sku,
          productName: variant.product?.name,
          warehouseName: s.warehouse?.name,
          currentStock: s.stock,
          threshold: parseInt(threshold),
        }))
    );

    res.json({
      success: true,
      data: alerts,
      totalAlerts: alerts.length,
    });
  } catch (error) {
    console.error("Low Stock Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch low stock alerts",
    });
  }
};
