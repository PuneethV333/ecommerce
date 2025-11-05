import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../Context/AuthProvider.jsx";

const RestrictedRoutes = () => {
  const { loading, isLoggedIn } = useContext(AuthContext);

  if (loading) return <div>Loading...</div>;

  if (!isLoggedIn) return <Navigate to="/" replace />;

  return <Outlet />;
};

export default RestrictedRoutes;
