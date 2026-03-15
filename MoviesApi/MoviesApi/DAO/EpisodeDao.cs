using Dapper;
using Microsoft.Data.SqlClient;
using MoviesApi.ViewModels;

namespace EpisodeAPI.DAO
{
    public class EpisodeDao
    {
        private readonly string _connectionString;
        public EpisodeDao(string connectionString)
        {
            _connectionString = connectionString;
        }

        public int GetEpisodeCount(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT TOP 1 COUNT(DISTINCT EpisodeId) AS EpisodeCount
                FROM Episodes
                WHERE MovieId = @MovieId
                GROUP BY 
                    CASE
                        WHEN Language LIKE 'Thuyết Minh%' THEN 'Thuyết Minh'
                        WHEN Language LIKE 'Vietsub%' THEN 'Vietsub'
                        WHEN Language LIKE 'Lồng Tiếng%' THEN 'Lồng Tiếng'
                        WHEN Language LIKE 'NoSub%' THEN 'NoSub'
                        ELSE ''
                    END
                ORDER BY EpisodeCount DESC;";
                return conn.ExecuteScalar<int>(sql, new { MovieId = movieId });
            }
        }

        public List<EpisodeDisplay> GetEpisodesByMovie(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT EpisodeId, EpisodeTitle, Language, Quality, VideoUrl
                FROM Episodes
                WHERE MovieId = @MovieId
                ORDER BY EpisodeNumber";
                return conn.Query<EpisodeDisplay>(sql, new { MovieId = movieId }).AsList();
            }
        }
    }
}
