import express from "express";
import {
  createOrder,
  getAllOrders,
  getCustomerOrders,
  getOrderById,
  updateOrderStatus,
} from "../controllers/Orders.js";

const router = express.Router();

router.post("", createOrder);
router.get("", getAllOrders);
router.get("/customer/:customerId",getCustomerOrders)
router.get("/:id", getOrderById);
router.put("/:id/status",updateOrderStatus)



export default router;
