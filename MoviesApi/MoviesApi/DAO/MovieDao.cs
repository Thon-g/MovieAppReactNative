using Dapper;
using Microsoft.Data.SqlClient;
using MoviesApi.Models;
using MoviesApi.ViewModels;

namespace MovieAPI.DAO
{
    public class MovieDao
    {
        private readonly string _connectionString;
        public MovieDao(string connectionString)
        {
            _connectionString = connectionString;
        }

        //Read - Lấy danh sách phim với phân trang (lazy loading)
        public List<MovieCard> GetMoviesLazy(int offset, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT MovieId, Title, PosterUrl, ThumbUrl
                FROM Movies
                ORDER BY MovieId
                OFFSET @Offset ROWS
                FETCH NEXT @Limit ROWS ONLY";

                return conn.Query<MovieCard>(sql, new { Offset = offset, Limit = limit }).AsList();
            }
        }

        public List<MovieCard> GetMoviesByType(string type, int offset, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT MovieId ,Title, PosterUrl, ThumbUrl
                FROM Movies
                WHERE type = @Type
                ORDER BY MovieId
                OFFSET @Offset ROWS
                FETCH NEXT @Limit ROWS ONLY";

                return conn.Query<MovieCard>(sql, new {Type = type , Offset = offset, Limit = limit }).AsList();
            }
        }


        //Read - Lấy 1 phim theo ID
        public MovieDetail GetMovieById(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT MovieId, Title, OriginName, Description, ReleaseDate, Duration, PosterUrl, ThumbUrl, Type
                FROM Movies 
                WHERE MovieId = @MovieId";

                return conn.QueryFirstOrDefault<MovieDetail>(sql, new { MovieId = id });
            }
        }

        public List<MovieCard> GetMovieSameCategory(int movieId, int offset, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT M.MovieId, M.Title, M.PosterUrl, M.ThumbUrl
                FROM Movies M
                JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                WHERE MC.CategoryId IN (
                    SELECT CategoryId 
                    FROM MovieCategory 
                    WHERE MovieId = @MovieId
                ) AND M.MovieId <> @MovieId
                ORDER BY NEWID()
                OFFSET @Offset ROWS
                FETCH NEXT @Limit ROWS ONLY";
                return conn.Query<MovieCard>(sql, new { MovieId = movieId, Offset = offset, Limit = limit }).AsList();
            }
        }

        public List<MovieCard> GetMovieByCategoryId(int cateId, int? cursor, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT TOP (@Limit) M.MovieId, M.Title, M.PosterUrl, M.ThumbUrl
                FROM Movies M
                JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                WHERE MC.CategoryId = @CateId
                AND (@Cursor IS NULL OR M.MovieId > @Cursor)
                ORDER BY M.MovieId";

                return conn.Query<MovieCard>(sql, new { CateId = cateId, Cursor = cursor, Limit = limit }).AsList();
            }
        }


        public Trailer GetTrailerByMovieId(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT TrailerUrl
                FROM Movies 
                WHERE MovieId = @MovieId";
                return conn.QueryFirstOrDefault<Trailer>(sql, new { MovieId = movieId });
            }
        }

        public List<int> SearchMoviesByKeyword(string keyword, int offset, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT MovieId
                FROM Movies M
                WHERE M.Title COLLATE SQL_Latin1_General_CP1_CI_AI LIKE @Keyword
                   OR M.Slug COLLATE SQL_Latin1_General_CP1_CI_AI LIKE @Keyword
                   OR M.OriginName COLLATE SQL_Latin1_General_CP1_CI_AI LIKE @Keyword
                ORDER BY M.MovieId
                OFFSET @Offset ROWS FETCH NEXT @Limit ROWS ONLY";

                var param = new
                {
                    Keyword = $"%{keyword}%",
                    Offset = offset,
                    Limit = limit
                };

                return conn.Query<int>(sql, param).ToList();
            }
        }


        public MovieItem GetMovieItem(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT 
                    M.MovieId, M.Title, M.PosterUrl, M.ThumbUrl, M.Type, M.ReleaseDate,
                    C.CountryName, CA.CategoryName
                FROM Movies M
                JOIN Countries C ON C.CountryId = M.CountryId
                JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                JOIN Categories CA ON MC.CategoryId = CA.CategoryId
                WHERE M.MovieId = @MovieId";

                var lookup = new Dictionary<int, MovieItem>();

                var result = conn.Query<MovieItem, string, MovieItem>(
                    sql,
                    (movie, categoryName) =>
                    {
                        if (!lookup.TryGetValue(movie.MovieId, out var m))
                        {
                            m = movie;
                            m.Categories = new List<string>();
                            lookup.Add(m.MovieId, m);
                        }
                        m.Categories.Add(categoryName);
                        return m;
                    },
                    new { MovieId = movieId },
                    splitOn: "CategoryName"
                );

                return lookup.Values.FirstOrDefault();
            }
        }

        public List<MovieItem> GetMovieItems(int[] movieIds)
        {
            var lookup = new List<MovieItem>();
            foreach (var id in movieIds)
            {
                var movie = GetMovieItem(id);
                if (movie != null) lookup.Add(movie);
            }
            return lookup;
        }

        public List<int> GetFavoriteMovies(int userId, int? cursor, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT TOP (@Limit) MovieId
                FROM Favorites
                WHERE UserId = @UserId
                  AND (@Cursor IS NULL OR MovieId > @Cursor)
                ORDER BY MovieId";
                return conn.Query<int>(sql, new { UserId = userId, Cursor = cursor, Limit = limit }).AsList();
            }
        }

        public List<MovieCard> FilterMovies(int? categoryId, int? countryId, int? year, string? type, int? cursor, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                var sql = @"
                SELECT DISTINCT TOP (@Limit) M.MovieId, M.Title, M.PosterUrl, M.ThumbUrl
                FROM Movies M
                LEFT JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                WHERE 1=1
                    AND (@Cursor IS NULL OR M.MovieId > @Cursor)
                    AND (@CategoryId IS NULL OR MC.CategoryId = @CategoryId)
                    AND (@CountryId IS NULL OR M.CountryId = @CountryId)
                    AND (@Year IS NULL OR YEAR(M.ReleaseDate) = @Year)
                    AND (@Type IS NULL OR M.Type = @Type)
                ORDER BY M.MovieId";

                return conn.Query<MovieCard>(sql, new
                {
                    CategoryId = categoryId,
                    CountryId = countryId,
                    Year = year,
                    Type = type,
                    Cursor = cursor,
                    Limit = limit
                }).AsList();
            }
        }


        //Create - Thêm phim mới
        public void AddMovie(Movie movie)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"INSERT INTO Movies (Title, Slug, Description) 
                               VALUES (@Title, @Slug, @Description)";
                conn.Execute(sql, movie);
            }
        }

        //Update - Cập nhật phim
        public void UpdateMovie(Movie movie)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"UPDATE Movies 
                               SET Title = @Title, Slug = @Slug, Description = @Description 
                               WHERE MovieId = @MovieId";
                conn.Execute(sql, movie);
            }
        }

        //Delete - Xóa phim
        public void DeleteMovie(int id)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "DELETE FROM Movies WHERE MovieId = @MovieId";
                conn.Execute(sql, new { MovieId = id });
            }
        }
    }
}
