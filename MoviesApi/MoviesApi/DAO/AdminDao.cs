using Microsoft.Data.SqlClient;
using MoviesApi.Helpers;
using MoviesApi.Models;
using Dapper;
using MoviesApi.ViewModels;

namespace AdminAPI.DAO
{
    public class AdminDao
    {
        private readonly string _connectionString;
        public AdminDao(string connectionString)
        {
            _connectionString = connectionString;
        }

        public Admin? Login(string email, string password)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "SELECT * FROM Admins WHERE Email = @Email";
                var admin = conn.QuerySingleOrDefault<Admin>(sql, new { Email = email });

                if (admin == null) return null;

                // Kiểm tra mật khẩu
                bool isValid = DataEncryption.VerifyPassword(password, admin.PasswordHash);
                return isValid ? admin : null;
            }
        }

    }
}
