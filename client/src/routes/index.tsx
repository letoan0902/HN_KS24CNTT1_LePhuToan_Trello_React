import LazyLoad from "@/components/LazyLoad";
import ProtectedRoute from "@/components/ProtectedRoute";
import React from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";

const Login = React.lazy(() => import("@/pages/login"));
const Register = React.lazy(() => import("@/pages/register"));
const Dashboard = React.lazy(() => import("@/pages/dashboard"));
const BoardDetail = React.lazy(() => import("@/pages/boardDetail"));

const routers = createBrowserRouter([
  {
    path: "/",
    element: <Navigate to="/login" replace />,
  },
  {
    path: "/login",
    element: <LazyLoad children={<Login />} />,
  },
  {
    path: "/register",
    element: <LazyLoad children={<Register />} />,
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <LazyLoad children={<Dashboard />} />
      </ProtectedRoute>
    ),
  },
  {
    path: "/board/:id",
    element: (
      <ProtectedRoute>
        <LazyLoad children={<BoardDetail />} />
      </ProtectedRoute>
    ),
  },
]);

export default routers;
