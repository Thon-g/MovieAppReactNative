using Dapper;
using Microsoft.Data.SqlClient;
using MoviesApi.Models;

namespace CategoryAPI.DAO
{
    public class CategoryDao
    {
        private readonly string _connectionString;
        public CategoryDao(string connectionString)
        {
            _connectionString = connectionString;
        }
        public List<Category> GetAllCategories()
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "SELECT * FROM Categories";
                return conn.Query<Category>(sql).AsList();
            }
        }

        public List<Category> GetCategoriesByMovieId(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT CA.*
                FROM Movies M JOIN MovieCategory MC ON M.MovieId = MC.MovieId
			                JOIN Categories CA ON MC.CategoryId = CA.CategoryId
                WHERE M.MovieId = @MovieId";
                return conn.Query<Category>(sql, new { MovieId = movieId }).AsList();
            }
        }
    }
}
