// src/main.tsx
import React from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./App.css";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App.tsx";
import AxiosInterceptor from "./core/components/Interceptor/Interceptor.tsx";
import { ToastContainer } from "react-toastify";

const router = createBrowserRouter([
  {
    path: "/*",
    element: (
      <div className="wrapper">
        <ToastContainer />
        {<div className="ellipsis" />}
        <App />
      </div>
    ),
  },
]);

createRoot(document.getElementById("root")!).render(
  <>
  
    <AxiosInterceptor />
    <RouterProvider router={router} />
    <ToastContainer />
  </>
);
