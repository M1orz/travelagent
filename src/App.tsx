import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import PrivateRoute from "@/components/auth/PrivateRoute";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Planner from "@/pages/Planner";
import TripDetail from "@/pages/TripDetail";
import History from "@/pages/History";
import Admin from "@/pages/Admin";

export default function App() {
  return (
    <Router>
      <Routes>
        {/* 公开路由 */}
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* 受保护的路由 */}
        <Route path="/planner" element={
          <Layout>
            <PrivateRoute>
              <Planner />
            </PrivateRoute>
          </Layout>
        } />
        <Route path="/trips/:id" element={
          <Layout>
            <PrivateRoute>
              <TripDetail />
            </PrivateRoute>
          </Layout>
        } />
        <Route path="/history" element={
          <Layout>
            <PrivateRoute>
              <History />
            </PrivateRoute>
          </Layout>
        } />
        <Route path="/admin" element={
          <Layout>
            <PrivateRoute>
              <Admin />
            </PrivateRoute>
          </Layout>
        } />
      </Routes>
    </Router>
  );
}
