using Dapper;
using Microsoft.Data.SqlClient;
using MoviesApi.DAO;
using MoviesApi.ViewModels;

namespace ManagePageAPI.DAO
{
    public class ManagePageDao
    {
        private readonly string _connectionString;
        public ManagePageDao(string connectionString)
        {
            _connectionString = connectionString;
        }
        public List<manage_MovieItem> GetMovies(int? cursor, int limit = 20)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT DISTINCT TOP (@Limit) MovieId, OriginName, PosterUrl, Type, ReleaseDate, CountryName
                FROM Movies M
                JOIN Countries C ON C.CountryId = M.CountryId
                WHERE @Cursor IS NULL OR MovieId > @Cursor
                ORDER BY M.MovieId";

                return conn.Query<manage_MovieItem>(sql, new { Cursor = cursor, Limit = limit }).AsList();
            }
        }

        public manage_MovieItem GetMovieItem(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT MovieId, OriginName, PosterUrl, Type, ReleaseDate, CountryName
                FROM Movies M
                JOIN Countries C ON C.CountryId = M.CountryId
                WHERE MovieId = @MovieId";

                return conn.QueryFirstOrDefault<manage_MovieItem>(sql, new { MovieId = movieId });
            }
        }

        public List<manage_MovieItem> GetListMovieItem(int[] movieIds)
        {
            var lookup = new List<manage_MovieItem>();
            foreach (var id in movieIds)
            {
                var movie = GetMovieItem(id);
                if (movie != null)
                    lookup.Add(movie);
            }
            return lookup;
        }

        public List<manage_MovieItem> FilterMovies(int? categoryId, int? countryId, int? year, string? type, int? cursor, int limit)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                var sql = @"
                WITH MovieCTE AS (
                    SELECT
                        M.MovieId,
                        M.OriginName,
                        M.PosterUrl,
                        M.Type,
                        M.ReleaseDate,
                        C.CountryName,
                        ROW_NUMBER() OVER(PARTITION BY M.MovieId ORDER BY M.MovieId) AS RowNum
                    FROM Movies M
                    LEFT JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                    LEFT JOIN Countries C ON M.CountryId = C.CountryId
                    WHERE (@CategoryId IS NULL OR MC.CategoryId = @CategoryId)
                        AND (@CountryId IS NULL OR M.CountryId = @CountryId)
                        AND (@Year IS NULL OR YEAR(M.ReleaseDate) = @Year)
                        AND (@Type IS NULL OR M.Type = @Type)
                )
                SELECT *
                FROM MovieCTE
                WHERE RowNum = 1
                ORDER BY MovieId
                OFFSET ISNULL(@Cursor, 0) ROWS
                FETCH NEXT @Limit ROWS ONLY;";

                return conn.Query<manage_MovieItem>(sql, new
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

        public manage_DetailMovie GetMovieDetail(int? movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                SELECT 
                M.MovieId, Title, OriginName, Description, ReleaseDate, Duration, 
                PosterUrl, ThumbUrl, TrailerUrl, type, chieurap, IsVip, C.CountryName, CA.CategoryName
                FROM Movies M
                JOIN Countries C ON C.CountryId = M.CountryId
                JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                JOIN Categories CA ON MC.CategoryId = CA.CategoryId
                WHERE M.MovieId = @MovieId";

                var lookup = new Dictionary<int, manage_DetailMovie>();

                var result = conn.Query<manage_DetailMovie, string, manage_DetailMovie>(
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

        public bool UpdateMovie(int movieId, UpdateMovieRequest request)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var transaction = conn.BeginTransaction())
                {
                    try
                    {
                        // 1. Kiểm tra phim có tồn tại không
                        string checkSql = "SELECT COUNT(1) FROM Movies WHERE MovieId = @MovieId";
                        int exists = conn.ExecuteScalar<int>(checkSql, new { MovieId = movieId }, transaction);

                        if (exists == 0)
                        {
                            throw new Exception($"Không tìm thấy phim với ID: {movieId}");
                        }

                        // 2. Kiểm tra CountryId có hợp lệ không
                        string checkCountrySql = "SELECT COUNT(1) FROM Countries WHERE CountryId = @CountryId";
                        int countryExists = conn.ExecuteScalar<int>(checkCountrySql,
                            new { CountryId = request.CountryId }, transaction);

                        if (countryExists == 0)
                        {
                            throw new Exception($"Không tìm thấy quốc gia với ID: {request.CountryId}");
                        }

                        // 3. Kiểm tra tất cả CategoryIds có hợp lệ không
                        string checkCategoriesSql = @"
                            SELECT COUNT(1) 
                            FROM Categories 
                            WHERE CategoryId IN @CategoryIds";

                        int validCategories = conn.ExecuteScalar<int>(checkCategoriesSql,
                            new { CategoryIds = request.CategoryIds }, transaction);

                        if (validCategories != request.CategoryIds.Count)
                        {
                            throw new Exception("Một hoặc nhiều thể loại không hợp lệ");
                        }

                        // 4. Cập nhật bảng Movies
                        string updateMovieSql = @"
                            UPDATE Movies 
                            SET 
                                Title = @Title,
                                OriginName = @OriginName,
                                Description = @Description,
                                ReleaseDate = @ReleaseDate,
                                Duration = @Duration,
                                PosterUrl = @PosterUrl,
                                ThumbUrl = @ThumbUrl,
                                TrailerUrl = @TrailerUrl,
                                Type = @Type,
                                CountryId = @CountryId,
                                Chieurap = @Chieurap,
                                IsVip = @IsVip,
                                UpdatedAt = GETDATE()
                            WHERE MovieId = @MovieId";

                        int rowsAffected = conn.Execute(updateMovieSql, new
                        {
                            MovieId = movieId,
                            Title = request.Title,
                            OriginName = request.OriginName,
                            Description = request.Description,
                            ReleaseDate = request.ReleaseDate,
                            Duration = request.Duration,
                            PosterUrl = request.PosterUrl,
                            ThumbUrl = request.ThumbUrl,
                            TrailerUrl = request.TrailerUrl,
                            Type = request.Type,
                            CountryId = request.CountryId,
                            Chieurap = request.Chieurap,
                            IsVip = request.IsVip
                        }, transaction);

                        if (rowsAffected == 0)
                        {
                            throw new Exception("Không thể cập nhật phim");
                        }

                        // 5. Xóa tất cả thể loại cũ trong MovieCategory
                        string deleteCategoriesSql = "DELETE FROM MovieCategory WHERE MovieId = @MovieId";
                        conn.Execute(deleteCategoriesSql, new { MovieId = movieId }, transaction);

                        // 6. Thêm lại các thể loại mới
                        string insertCategorySql = @"
                            INSERT INTO MovieCategory (MovieId, CategoryId) 
                            VALUES (@MovieId, @CategoryId)";

                        foreach (var categoryId in request.CategoryIds)
                        {
                            conn.Execute(insertCategorySql, new
                            {
                                MovieId = movieId,
                                CategoryId = categoryId
                            }, transaction);
                        }

                        // 7. Commit transaction
                        transaction.Commit();
                        return true;
                    }
                    catch (Exception ex)
                    {
                        // Rollback nếu có lỗi
                        transaction.Rollback();
                        throw new Exception($"Lỗi khi cập nhật phim: {ex.Message}", ex);
                    }
                }
            }
        }
        public bool MovieExists(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "SELECT COUNT(1) FROM Movies WHERE MovieId = @MovieId";
                return conn.ExecuteScalar<int>(sql, new { MovieId = movieId }) > 0;
            }
        }

        public int CreateMovie(CreateMovieRequest request)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                conn.Open();
                using (var transaction = conn.BeginTransaction())
                {
                    try
                    {
                        // 1. Kiểm tra CountryId có hợp lệ không
                        string checkCountrySql = "SELECT COUNT(1) FROM Countries WHERE CountryId = @CountryId";
                        int countryExists = conn.ExecuteScalar<int>(checkCountrySql,
                            new { CountryId = request.CountryId }, transaction);

                        if (countryExists == 0)
                        {
                            throw new Exception($"Không tìm thấy quốc gia với ID: {request.CountryId}");
                        }

                        // 2. Kiểm tra tất cả CategoryIds có hợp lệ không
                        string checkCategoriesSql = @"
                            SELECT COUNT(1) 
                            FROM Categories 
                            WHERE CategoryId IN @CategoryIds";

                        int validCategories = conn.ExecuteScalar<int>(checkCategoriesSql,
                            new { CategoryIds = request.CategoryIds }, transaction);

                        if (validCategories != request.CategoryIds.Count)
                        {
                            throw new Exception("Một hoặc nhiều thể loại không hợp lệ");
                        }

                        // 3. Kiểm tra phim đã tồn tại chưa (dựa trên OriginName)
                        string checkDuplicateSql = @"
                            SELECT COUNT(1) 
                            FROM Movies 
                            WHERE OriginName = @OriginName";

                        int duplicateCount = conn.ExecuteScalar<int>(checkDuplicateSql,
                            new { OriginName = request.OriginName }, transaction);

                        if (duplicateCount > 0)
                        {
                            throw new Exception($"Phim với tên gốc '{request.OriginName}' đã tồn tại");
                        }

                        // 4. Thêm phim mới vào bảng Movies
                        string insertMovieSql = @"
                            INSERT INTO Movies (
                                Title, 
                                OriginName, 
                                Description, 
                                ReleaseDate, 
                                Duration, 
                                PosterUrl, 
                                ThumbUrl, 
                                TrailerUrl, 
                                Type, 
                                CountryId, 
                                Chieurap, 
                                IsVip,
                                CreatedAt,
                                UpdatedAt
                            )
                            VALUES (
                                @Title,
                                @OriginName,
                                @Description,
                                @ReleaseDate,
                                @Duration,
                                @PosterUrl,
                                @ThumbUrl,
                                @TrailerUrl,
                                @Type,
                                @CountryId,
                                @Chieurap,
                                @IsVip,
                                GETDATE(),
                                GETDATE()
                            );
                            SELECT CAST(SCOPE_IDENTITY() AS INT);";

                        int newMovieId = conn.ExecuteScalar<int>(insertMovieSql, new
                        {
                            Title = request.Title,
                            OriginName = request.OriginName,
                            Description = request.Description ?? string.Empty,
                            ReleaseDate = request.ReleaseDate,
                            Duration = request.Duration,
                            PosterUrl = request.PosterUrl ?? string.Empty,
                            ThumbUrl = request.ThumbUrl ?? string.Empty,
                            TrailerUrl = request.TrailerUrl ?? string.Empty,
                            Type = request.Type,
                            CountryId = request.CountryId,
                            Chieurap = request.Chieurap,
                            IsVip = request.IsVip
                        }, transaction);

                        if (newMovieId <= 0)
                        {
                            throw new Exception("Không thể tạo phim mới");
                        }

                        // 5. Thêm các thể loại vào bảng MovieCategory
                        string insertCategorySql = @"
                            INSERT INTO MovieCategory (MovieId, CategoryId) 
                            VALUES (@MovieId, @CategoryId)";

                        foreach (var categoryId in request.CategoryIds)
                        {
                            conn.Execute(insertCategorySql, new
                            {
                                MovieId = newMovieId,
                                CategoryId = categoryId
                            }, transaction);
                        }

                        // 6. Commit transaction
                        transaction.Commit();

                        return newMovieId;
                    }
                    catch (Exception ex)
                    {
                        // Rollback nếu có lỗi
                        transaction.Rollback();
                        throw new Exception($"Lỗi khi tạo phim: {ex.Message}", ex);
                    }
                }
            }
        }

        public bool MovieExistsByOriginName(string originName)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = "SELECT COUNT(1) FROM Movies WHERE OriginName = @OriginName";
                return conn.ExecuteScalar<int>(sql, new { OriginName = originName }) > 0;
            }
        }

        public manage_DetailMovie GetMovieById(int movieId)
        {
            using (var conn = new SqlConnection(_connectionString))
            {
                string sql = @"
                    SELECT 
                        M.MovieId, Title, OriginName, Description, ReleaseDate, Duration, 
                        PosterUrl, ThumbUrl, TrailerUrl, type, chieurap, IsVip, 
                        C.CountryName, CA.CategoryName
                    FROM Movies M
                    JOIN Countries C ON C.CountryId = M.CountryId
                    JOIN MovieCategory MC ON M.MovieId = MC.MovieId
                    JOIN Categories CA ON MC.CategoryId = CA.CategoryId
                    WHERE M.MovieId = @MovieId";

                var lookup = new Dictionary<int, manage_DetailMovie>();

                var result = conn.Query<manage_DetailMovie, string, manage_DetailMovie>(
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

    }
}
