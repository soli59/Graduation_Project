// src/App.jsx
import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import Login from "./pages/login";
import ActivitiesPage from "./pages/activities"; // Import the new activities page
import ForgotPassword from "./pages/forget-password";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/activities" element={<ActivitiesPage />} />
      {/* Add the new route */}
      <Route path="/forget-password" element={<ForgotPassword />} />
      {/* Add the new route */}
    </Routes>
  );
}
