import React from "react";
import Sidebar from "./Sidebar";
import { Outlet, useNavigate } from "react-router-dom";
import "../styles/admin.css";

const AdminLayout: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    navigate("/login");
  };

  return (
    <div className="admin-container">
      <Sidebar />
      <div className="main-content">
        <div className="main-header">
          <h2>Trang quản trị</h2>
          <button
            onClick={handleLogout}
            style={{
              background: "#1e1f26",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              padding: "8px 16px",
              cursor: "pointer",
            }}
          >
            Đăng xuất
          </button>
        </div>
        {/* 👇 Outlet sẽ hiển thị Dashboard / Movies / Users / v.v */}
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;
