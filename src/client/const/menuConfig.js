import {
  Home,
  Users,
  Settings,
  MenuIcon,
  SquareLibrary,
  ShieldUser,
  Package,
  ShoppingCart,
  BarChart3,
  Warehouse,
  ListOrderedIcon,
} from "lucide-react";

export const menuConfig = [
  {
    icon: Home,
    label: "Dashboard",
    link: "/",
    allowedRoles: ["admin", "stockist", "manager", "support"],
  },
  {
    icon: ListOrderedIcon,
    label: "Orders",
    link: "/orders",
    allowedRoles: ["admin","manager"],
  },
  {
    icon: MenuIcon,
    label: "Categories",
    link: "/category",
    allowedRoles: ["admin", "manager"],
  },
  {
    icon: SquareLibrary,
    label: "Products",
    link: "/products",
    allowedRoles: ["admin", "stockist", "manager"],
  },
  {
    icon: Package,
    label: "Inventory",
    link: "/inventory",
    allowedRoles: ["admin", "stockist"],
  },
  //   {
  //     icon: ShoppingCart,
  //     label: "Orders",
  //     link: "/orders",
  //     allowedRoles: ["admin", "manager", "support"]
  //   },
  //   {
  //     icon: BarChart3,
  //     label: "Reports",
  //     link: "/reports",
  //     allowedRoles: ["admin", "manager"]
  //   },
  {
    icon: Users,
    label: "Customers",
    link: "/users",
    allowedRoles: ["admin"],
  },
  {
    icon: ShieldUser,
    label: "Admins",
    link: "/admins",
    allowedRoles: ["admin"],
  },
  {
    icon: Warehouse,
    label: "Warehouse",
    link: "/warehouse",
    allowedRoles: ["admin"],
  },
  //   {
  //     icon: Settings,
  //     label: "Settings",
  //     link: "/settings",
  //     allowedRoles: ["admin", "stockist", "manager", "support"]
  //   },
];
