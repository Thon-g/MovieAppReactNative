import React, { useEffect, useState } from "react";
import userApi from "../api/userApi";
import { User } from "../models/User";

const UserList: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [cursor, setCursor] = useState<number | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const loadUsers = async (reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const data = await userApi.getUsers(reset ? null : cursor, 20);
      if (data.length > 0) {
        setUsers((prev) => (reset ? data : [...prev, ...data]));
        setCursor(data[data.length - 1].UserId);
        setHasMore(data.length >= 20);
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.error("Lỗi khi tải danh sách user:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers(true);
  }, []);

  return (
    <div className="container mt-4">
      <h2>Người dùng</h2>
      <table className="table table-striped mt-3">
        <thead>
          <tr>
            <th>Avatar</th>
            <th>Email</th>
            <th>Tên hiển thị</th>
            <th>Username</th>
            <th>VIP</th>
            <th>AuthProvider</th>
            <th>Ngày tạo</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && !loading ? (
            <tr>
              <td colSpan={7} className="text-center">Chưa có user</td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.UserId}>
                <td>
                  <img
                    src={user.AvatarUrl || "/default-avatar.png"}
                    alt={user.UserName}
                    style={{ width: 50, height: 50, borderRadius: "50%" }}
                  />
                </td>
                <td>{user.Email}</td>
                <td>{user.ProfileName}</td>
                <td>{user.UserName}</td>
                <td>{user.IsVip}</td>
                <td>{user.AuthProvider}</td>
                <td>{new Date(user.CreatedAt).toLocaleDateString()}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {hasMore && (
        <button
          className="btn btn-primary"
          onClick={() => loadUsers()}
          disabled={loading}
        >
          {loading ? "Đang tải..." : "Tải thêm"}
        </button>
      )}
    </div>
  );
};

export default UserList;
