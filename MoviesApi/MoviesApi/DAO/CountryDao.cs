using Dapper;
using Microsoft.Data.SqlClient;
using MoviesApi.Models;

namespace CountryAPI.DAO
{
    public class CountryDao
    {
        private readonly string _connectionString;
        public CountryDao(string connectionString)
        {
            _connectionString = connectionString;
        }

        public List<Country> GetAll()
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "SELECT CountryId, CountryName FROM Countries";
                return conn.Query<Country>(sql).AsList();
            }
        }

        public List<Country> GetCountriesByMovieId(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT C.CountryId, C.CountryName
                FROM Countries C JOIN Movies M ON C.CountryId = M.CountryId
                WHERE M.MovieId = @MovieId";
                return conn.Query<Country>(sql, new { MovieId = movieId }).AsList();
            }
        }
    }
}
