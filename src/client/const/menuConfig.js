// menuConfig.js
import {
  Home,
  Users,
  MenuIcon,
  SquareLibrary,
  ShieldUser,
  Package,
  Warehouse,
  ListOrderedIcon,
  Tags,
  Boxes,
  MenuSquare,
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
    allowedRoles: ["admin", "manager"],
  },
  {
    icon: SquareLibrary,
    label: "Products",
    allowedRoles: ["admin", "stockist", "manager"],
    children: [
      {
        label: "All Products",
        link: "/products",
        icon: Boxes,
      },
      {
        label: "Categories",
        link: "/category",
        icon: MenuSquare,
      },
      {
        label: "Tags",
        link: "/tags",
        icon: Tags,
      },
    ],
  },
  // {
  //   icon: Package,
  //   label: "Inventory",
  //   link: "/inventory",
  //   allowedRoles: ["admin", "stockist"],
  // },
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
];
