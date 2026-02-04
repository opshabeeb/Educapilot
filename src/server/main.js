import express from "express";
import ViteExpress from "vite-express";
import dotenv from "dotenv";
import connectDb from "./config/DB.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import varientRoutes from "./routes/varientRoutes.js";
import warehouseRoutes from "./routes/warehouseRoutes.js";
import adminRoutes from "./routes/Admin.js";
import inventoryRoutes from "./routes/inventoryRoues.js";
import setupPassport from "./authentication/passport.js";
import userRoutes from "./routes/userRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import tagsRouter from "./routes/tagRoutes.js";
import passport from "passport";
import { handleSession } from "./authentication/session.js";

dotenv.config();
connectDb();

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

handleSession(app, process.env.MONGO_URL);

setupPassport(passport);

app.use(passport.initialize());
app.use(passport.session());

app.use("/api/admin", adminRoutes);
app.use("/api/auth", userRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/product", productRoutes);
app.use("/api/varient", varientRoutes);
app.use("/api/warehouse", warehouseRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/order", orderRoutes);
app.use("/api/tag", tagsRouter);
app.get("/debug-session", (req, res) => {
  res.json(req.session);
});

app.get("/hello", (req, res) => {
  res.send("Hello Vite + React!");
});

ViteExpress.listen(app, 3000, () =>
  console.log("Server is listening on port 3000...")
);
