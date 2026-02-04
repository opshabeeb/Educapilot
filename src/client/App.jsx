import {
  createBrowserRouter,
  Navigate,
  Outlet,
  RouterProvider,
  useOutletContext,
} from "react-router-dom";
import Login from "./pages/Login";
import ProtectedLayout from "./components/protectedLayout/ProtectedLayout";
import CategoryPage from "./pages/category/CategoryPage";
import Dashboard from "./pages/Dashboard";
import CategoryDetailPage from "./pages/category/CategoryDetailPage";
import ProductsTable from "./pages/products/ProductsTable";
import ProductDetailPage from "./pages/products/ProductDetailPage";
import InventoryPage from "./pages/inventory/InventoryPage";
import UserManagementTable from "./pages/users/UsersManagementTable";
import UserDetailPage from "./pages/users/UserDetailPage";
import AdminManagementPage from "./pages/admin/AdminManagementPage";
import WarehouseManagementTable from "./pages/warehouse/WarehouseManagementTable";
import OrderManagementPage from "./pages/orders/OrderManagementPage";
import OrderDetailPage from "./pages/orders/OrderDetailPage";
import TagsManagementPage from "./pages/tags/TagsManagementPage";

export const RoleGuard = ({ allowedRoles, children }) => {
  const { user } = useOutletContext();

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const router = createBrowserRouter([
  {
    path: "",
    children: [
      { path: "login", element: <Login /> },
      {
        path: "",
        element: <ProtectedLayout />,
        children: [
          { path: "", element: <Dashboard /> },
          {
            path: "category",
            children: [
              {
                path: "",
                element: <CategoryPage />,
              },
              { path: ":id", element: <CategoryDetailPage /> },
            ],
          },
          {
            path: "products",
            children: [
              { path: "", element: <ProductsTable /> },
              { path: ":slug", element: <ProductDetailPage /> },
            ],
          },
          {
            path: "inventory",
            children: [{ path: "", element: <InventoryPage /> }],
          },
          {
            path: "users",
            element: (
              <RoleGuard allowedRoles={["admin"]}>
                <Outlet />
              </RoleGuard>
            ),
            children: [
              { path: "", element: <UserManagementTable /> },
              { path: ":id", element: <UserDetailPage /> },
            ],
          },
          {
            path: "admins",
            element: (
              <RoleGuard allowedRoles={["admin"]}>
                <AdminManagementPage />
              </RoleGuard>
            ),
          },
          {
            path: "warehouse",
            element: (
              <RoleGuard allowedRoles={["admin"]}>
                <WarehouseManagementTable />
              </RoleGuard>
            ),
          },
          {
            path: "orders",
            element: (
              <RoleGuard allowedRoles={["admin"]}>
                <Outlet />
              </RoleGuard>
            ),
            children: [
              { path: "", element: <OrderManagementPage /> },
              { path: ":id", element: <OrderDetailPage /> },
            ],
          },
          {
            path: "tags",
            element: <TagsManagementPage />,
          },
        ],
      },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
