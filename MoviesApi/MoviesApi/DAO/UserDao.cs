using Dapper;
using MoviesApi.Helpers;
using Microsoft.Data.SqlClient;
using MoviesApi.Models;

namespace UserAPI.DAO
{
    public class UserDao
    {
        private readonly string _connectionString;

        public UserDao(string connectionString)
        {
            _connectionString = connectionString;
        }

        public User? GetUserByUsername(string username)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"SELECT UserId, UserName, Email, PasswordHash, ProfileName, AvatarUrl, IsVip, CreatedAt 
                       FROM Users WHERE UserName = @UserName";
                return conn.QueryFirstOrDefault<User>(sql, new { UserName = username });
            }
        }


        public User? Login(string username, string password)
        {
            var user = GetUserByUsername(username);
            if (user == null) return null;

            // Kiểm tra mật khẩu
            bool isValid = DataEncryption.VerifyPassword(password, user.PasswordHash);
            return isValid ? user : null;
        }


        public bool CreateUser(string Email, string UserName, string Password)
        {
            using var conn = new SqlConnection(_connectionString);
            if (IsUserExists(UserName, Email))
            {
                return false;
            }

            // Hash password bằng BCrypt
            string passwordHash = Password.ToBCrypt();

            // SQL insert
            string sql = @"
                INSERT INTO Users (Email, UserName, PasswordHash)
                VALUES (@Email, @UserName, @PasswordHash)";

            try
            {
                int rows = conn.Execute(sql, new
                {
                    Email = Email,
                    UserName = UserName,
                    PasswordHash = passwordHash
                });

                return rows > 0;
            }
            catch (SqlException ex)
            {
                // Nếu duplicate key (UserName hoặc Email), trả false
                if (ex.Number == 2627)
                {
                    return false;
                }

                throw;
            }
        }

        // Kiểm tra username hoặc email đã tồn tại
        public bool IsUserExists(string username, string email)
        {
            using var conn = new SqlConnection(_connectionString);

            string sql = @"SELECT COUNT(1) FROM Users 
                           WHERE UserName = @UserName OR Email = @Email";

            int count = conn.ExecuteScalar<int>(sql, new { UserName = username, Email = email });

            return count > 0;
        }

        public bool UpdateProfileName(int userId, string newProfileName)
        {
            using var conn = new SqlConnection(_connectionString);
            string sql = @"UPDATE Users SET ProfileName = @ProfileName WHERE UserId = @UserId";
            int rowsAffected = conn.Execute(sql, new { ProfileName = newProfileName, UserId = userId });
            return rowsAffected > 0;
        }

        public bool UpdatePassword(int userId, string newPassword)
        {
            using var conn = new SqlConnection(_connectionString);

            string newHashedPassword = newPassword.ToBCrypt();
            string sql = @"UPDATE Users SET PasswordHash = @PasswordHash WHERE UserId = @UserId";
            int rowsAffected = conn.Execute(sql, new { PasswordHash = newHashedPassword, UserId = userId });
            return rowsAffected > 0;
        }

        public bool AddMovieToFavorites(int userId, int movieId)
        {
            using var conn = new SqlConnection(_connectionString);
            // Kiểm tra nếu mục yêu thích đã tồn tại
            string checkSql = @"SELECT COUNT(1) FROM Favorites WHERE UserId = @UserId AND MovieId = @MovieId";
            int count = conn.ExecuteScalar<int>(checkSql, new { UserId = userId, MovieId = movieId });
            if (count > 0)
            {
                return false;
            }
            // Thêm vào mục yêu thích
            string insertSql = @"INSERT INTO Favorites (UserId, MovieId) VALUES (@UserId, @MovieId)";
            int rowsAffected = conn.Execute(insertSql, new { UserId = userId, MovieId = movieId });
            return rowsAffected > 0;
        }

        public bool IsMovieFavorite(int userId, int movieId)
        {
            string sql = "SELECT COUNT(*) FROM Favorite WHERE UserId = @UserId AND MovieId = @MovieId";
            using (SqlConnection conn = new SqlConnection(_connectionString))
            using (SqlCommand cmd = new SqlCommand(sql, conn))
            {
                cmd.Parameters.AddWithValue("@UserId", userId);
                cmd.Parameters.AddWithValue("@MovieId", movieId);
                conn.Open();
                int count = (int)cmd.ExecuteScalar();
                return count > 0;
            }
        }

        public bool RemoveMovieFromFavorites(int userId, int movieId)
        {
            using var conn = new SqlConnection(_connectionString);
            string sql = @"DELETE FROM Favorites WHERE UserId = @UserId AND MovieId = @MovieId";
            int rowsAffected = conn.Execute(sql, new { UserId = userId, MovieId = movieId });
            return rowsAffected > 0;
        }

        public bool UpdateAvatar(int userId, string avatarPath)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "UPDATE Users SET AvatarUrl = @AvatarUrl WHERE UserId = @UserId";
                var rows = conn.Execute(sql, new { AvatarUrl = avatarPath, UserId = userId });
                return rows > 0;
            }
        }

        public List<User> GetUsers(int? cursor = null, int limit = 20)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"SELECT TOP (@Limit) * FROM Users
                WHERE @Cursor IS NULL OR UserId > @Cursor";

                return conn.Query<User>(sql, new { Cursor = cursor, Limit = limit }).AsList();
            }
        }

    }
}
