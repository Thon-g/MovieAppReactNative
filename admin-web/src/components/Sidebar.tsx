import React from "react";
import { NavLink } from "react-router-dom";

const Sidebar: React.FC = () => {
  const adminEmail = localStorage.getItem("admin_email") || "Admin"; 

  return (
    <aside className="sidebar">
      <div className="brand">🎬 Movie Admin</div>

      <div className="user-info">
        <span>{adminEmail}</span>
      </div>

      <nav>
        <ul>
          {/* <li>
            <NavLink to="/dashboard" className={({ isActive }) => (isActive ? "active" : "")}>
              <i className="ti-home" /> Dashboard
            </NavLink>
          </li> */}
          <li>
            <NavLink to="/movies" className={({ isActive }) => (isActive ? "active" : "")}>
              <i className="ti-video-clapper" /> Quản lý phim
            </NavLink>
          </li>
          <li>
            <NavLink to="/users" className={({ isActive }) => (isActive ? "active" : "")}>
              <i className="ti-user" /> Người dùng
            </NavLink>
          </li>
          {/* <li>
            <NavLink to="/revenue" className={({ isActive }) => (isActive ? "active" : "")}>
              <i className="ti-money" /> Doanh thu
            </NavLink>
          </li> */}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;
