import { useState } from "react";
import { Menu, X, ChevronRight, LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { menuConfig } from "../const/menuConfig";
import { logout } from "../lib/auth";
import { ConfirmDialog } from "./ConfirmDialog";
import { checkAuth } from "../data/auth";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "./ui/accordion";

export default function Sidebar({ children, userRole = "admin", onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const { data } = checkAuth();
  const navigate = useNavigate();

  // Filter menu items based on user role
  const menuItems = menuConfig?.filter((item) =>
    item.allowedRoles.includes(userRole)
  );
  const handleLogout = () => {
    logout(navigate);
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-lg lg:hidden hover:bg-slate-50 transition-colors"
      >
        {isOpen ? (
          <X className="w-6 h-6 text-slate-700" />
        ) : (
          <Menu className="w-6 h-6 text-slate-700" />
        )}
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-72 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 p-6 border-b border-slate-200">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <span className="text-white font-bold text-xl">A</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">AppName</h1>
            <p className="text-xs text-slate-500 capitalize">{userRole}</p>
          </div>
        </div>

        {/* Navigation - Scrollable */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item, index) =>
            item.children ? (
              <Accordion
                key={index}
                type="single"
                collapsible
                className="border-none"
              >
                <AccordionItem value={item.label} className="border-none">
                  <AccordionTrigger className="w-full px-4 py-3 rounded-lg hover:bg-slate-50 text-slate-700 hover:text-blue-600 no-underline">
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </AccordionTrigger>

                  <AccordionContent className="pl-6 space-y-1">
                    {item.children.map((child, idx) => (
                      <Link
                        key={idx}
                        to={child.link}
                        className=" flex gap-2 px-2 py-2 rounded-md md:text-base text-slate-600 hover:bg-slate-50 hover:text-blue-600 transition"
                      >
                        {child.icon && <child.icon className="w-4 h-4" />}
                        {child.label}
                      </Link>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            ) : (
              <Link
                key={index}
                to={item.link}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition-all group"
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </Link>
            )
          )}
        </nav>

        {/* User Info & Logout at Bottom */}
        <div className="border-t border-slate-200">
          <div className="p-4 flex items-center gap-3 bg-slate-50">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {userRole?.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-slate-800 capitalize">
                {userRole} Account
              </p>
              <p className="text-xs text-slate-500">Logged in</p>
            </div>
          </div>

          <ConfirmDialog
            onConfirm={handleLogout}
            trigger={
              <button className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-colors group">
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Logout</span>
                <ChevronRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            }
          />
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-72 p-8">
        {children || (
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">
              Welcome to Dashboard
            </h2>
            <p className="text-slate-600">
              This is your main content area. The sidebar is fully functional
              with scrolling menu and logout option.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
