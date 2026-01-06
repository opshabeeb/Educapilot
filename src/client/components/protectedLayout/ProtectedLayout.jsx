import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import Sidebar from "../Sidebar";
import { checkAuth } from "../../data/auth";

const ProtectedLayout = () => {
  const { data, isLoading, isError } = checkAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (isError || !data?._id) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen font-lato">
      <Sidebar userRole={data.role}>
        <Outlet context={{ user: data }} />
      </Sidebar>
    </div>
  );
};

export default ProtectedLayout;
