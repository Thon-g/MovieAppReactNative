using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using MovieAPI.DAO;
using AdminAPI.DAO;
using CategoryAPI.DAO;
using CountryAPI.DAO;
using MoviesApi.ViewModels;
using ManagePageAPI.DAO;
using MoviesApi.DAO;
using Microsoft.AspNetCore.Http.HttpResults;
using UserAPI.DAO;

namespace MoviesApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class AdminController : ControllerBase
    {
        private readonly IConfiguration _config;
        private readonly AdminDao _adminDao;
        private readonly ManagePageDao _managePageDao;
        private readonly MovieDao _movieDao;
        private readonly CategoryDao _categoryDao;
        private readonly CountryDao _countryDao;
        private readonly UserDao _userDao;
        public AdminController(
            IConfiguration config, 
            AdminDao adminDao, 
            MovieDao movieDao, 
            ManagePageDao managePageDao,
            CategoryDao categoryDao, 
            CountryDao countryDao,
            UserDao userDao)
        {
            _config = config;
            _adminDao = adminDao;
            _managePageDao = managePageDao;
            _movieDao = movieDao;
            _categoryDao = categoryDao;
            _countryDao = countryDao;
            _userDao = userDao;
        }

        [HttpGet("movies")]
        public IActionResult GetMovies(int? cursor, int limit = 20)
        {
            var movies = _managePageDao.GetMovies(cursor, limit);
            return Ok(movies);
        }

        [HttpGet("items")]
        public IActionResult GetMovieItems([FromQuery] int[] movieIds)
        {
            var movies = _movieDao.GetMovieItems(movieIds);
            return Ok(movies);
        }

        [HttpGet("filter")]
        public IActionResult FilterMovies(
            int? categoryId = null,
            int? countryId = null,
            int? year = null,
            string? type = null,
            int? cursor = null,
            int limit = 20)
        {
            var movies = _managePageDao.FilterMovies(categoryId, countryId, year, type, cursor, limit);
            return Ok(movies);
        }

        [HttpGet("detail/{movieId}")]
        public IActionResult GetMovieDetail(int movieId)
        {
            var movieDetail = _managePageDao.GetMovieDetail(movieId);
            return Ok(movieDetail);
        }

        [HttpPut("movies/{movieId}")]
        public IActionResult UpdateMovie(int movieId, [FromBody] UpdateMovieRequest request)
        {
            try
            {
                // Validation
                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Dữ liệu không hợp lệ",
                        errors = ModelState.Values
                            .SelectMany(v => v.Errors)
                            .Select(e => e.ErrorMessage)
                            .ToList()
                    });
                }

                // Kiểm tra movieId có hợp lệ không
                if (movieId <= 0)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "MovieId không hợp lệ"
                    });
                }

                // Kiểm tra phim có tồn tại không
                if (!_managePageDao.MovieExists(movieId))
                {
                    return NotFound(new
                    {
                        success = false,
                        message = $"Không tìm thấy phim với ID: {movieId}"
                    });
                }

                // Thực hiện cập nhật
                bool result = _managePageDao.UpdateMovie(movieId, request);

                if (result)
                {
                    return Ok(new
                    {
                        success = true,
                        message = "Cập nhật phim thành công",
                        movieId = movieId
                    });
                }
                else
                {
                    return StatusCode(500, new
                    {
                        success = false,
                        message = "Không thể cập nhật phim"
                    });
                }
            }
            catch (Exception ex)
            {

                return StatusCode(500, new
                {
                    success = false,
                    message = "Đã xảy ra lỗi khi cập nhật phim",
                    error = ex.Message
                });
            }
        }

        [HttpPost("movies")]
        public IActionResult CreateMovie([FromBody] CreateMovieRequest request)
        {
            try
            {
                // Validation
                if (!ModelState.IsValid)
                {
                    return BadRequest(new
                    {
                        success = false,
                        message = "Dữ liệu không hợp lệ",
                        errors = ModelState.Values
                            .SelectMany(v => v.Errors)
                            .Select(e => e.ErrorMessage)
                            .ToList()
                    });
                }

                // Kiểm tra phim đã tồn tại chưa
                if (_managePageDao.MovieExistsByOriginName(request.OriginName))
                {
                    return Conflict(new
                    {
                        success = false,
                        message = $"Phim với tên gốc '{request.OriginName}' đã tồn tại trong hệ thống"
                    });
                }

                // Thực hiện tạo phim
                int newMovieId = _managePageDao.CreateMovie(request);

                if (newMovieId > 0)
                {
                    // Lấy thông tin phim vừa tạo (optional)
                    var movie = _managePageDao.GetMovieById(newMovieId);

                    return Created($"/api/Admin/movies/{newMovieId}", new CreateMovieResponse
                    {
                        Success = true,
                        Message = "Tạo phim thành công",
                        MovieId = newMovieId
                    });
                }
                else
                {
                    return StatusCode(500, new
                    {
                        success = false,
                        message = "Không thể tạo phim"
                    });
                }
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "Đã xảy ra lỗi khi tạo phim",
                    error = ex.Message
                });
            }
        }


        [HttpPost("login")]
        [AllowAnonymous]
        public IActionResult Login([FromBody] manage_LoginRequest request)
        {
            var admin = _adminDao.Login(request.Email, request.Password);
            if (admin == null)
                return Unauthorized(new { message = "Invalid email or password" });

            // Tạo JWT token
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, admin.AdminId.ToString()),
                new Claim(ClaimTypes.Email, admin.Email),
                new Claim(ClaimTypes.Role, "Admin")
            };

            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_config["Jwt:Key"]));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
            var token = new JwtSecurityToken(
                expires: DateTime.Now.AddHours(2),
                claims: claims,
                signingCredentials: creds
            );

            return Ok(new
            {
                token = new JwtSecurityTokenHandler().WriteToken(token),
                admin.AdminId,
                admin.Email
            });
        }

        [HttpGet("Users")]
        public IActionResult GetUsers(int? cursor = null, int limit = 20)
        {
            var users = _userDao.GetUsers(cursor, limit);
            return Ok(users);
        }

    }
}
