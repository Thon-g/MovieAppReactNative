import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./components/AdminLayout";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Login from "./pages/Login";
import MovieList from "./pages/MovieList";
import DetailMovie from "./pages/DetailMovie";
import AddMovie from "./pages/AddMovie";
import UpdateMovie from "./pages/UpdateMovie";

// Route bảo vệ
const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const token = localStorage.getItem("access_token");
  if (!token) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        {/* Trang login - redirect nếu đã đăng nhập */}
        <Route 
          path="/login" 
          element={
            localStorage.getItem("access_token") 
              ? <Navigate to="/movies" replace /> 
              : <Login />
          } 
        />

        {/* Routes admin được bảo vệ - sử dụng AdminLayout làm wrapper */}
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          {/* Index route - redirect "/" to "/dashboard" */}
          <Route index element={<Navigate to="/movies" replace />} />
          
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="movies" element={<MovieList />} />
          <Route path="movies/update/:movieId" element={<UpdateMovie />} />
          {/* <Route path="movies/detail/:movieId" element={<DetailMovie />} /> */}
          <Route path="movies/add" element={<AddMovie />} />
          <Route path="users" element={<Users />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;