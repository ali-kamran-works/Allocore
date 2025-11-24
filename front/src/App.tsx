import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import DrinkDetailPage from "./pages/DrinkDetailPage";
import NewDrinkPage from "./pages/NewDrinkPage";

const App: React.FC = () => {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/drinks/new" element={<NewDrinkPage />} />
        <Route path="/drinks/:id" element={<DrinkDetailPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
};

export default App;
