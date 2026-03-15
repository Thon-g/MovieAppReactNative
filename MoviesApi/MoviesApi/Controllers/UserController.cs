using Microsoft.AspNetCore.Mvc;
using UserAPI.DAO;
using MoviesApi.ViewModels;
using Azure.Core;

namespace UserAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class UserController : ControllerBase
    {
        private readonly UserDao _userDao;
        private readonly IWebHostEnvironment _env;
        public UserController(UserDao userDao, IWebHostEnvironment env)
        {
            _userDao = userDao;
            _env = env;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginRequest request)
        {
            var user = _userDao.Login(request.UserName, request.Password);

            if (user == null)
                return Unauthorized(new { message = "Invalid username or password" });

            return Ok(new
            {
                user.UserId,
                user.UserName,
                user.ProfileName,
                user.Email,
                user.AvatarUrl,
                user.CreatedAt,
                user.IsVip
            });
        }


        [HttpPost("register")]
        public IActionResult CreateUser([FromBody] RegisterRequest registerRequest)
        {
            bool created = _userDao.CreateUser(registerRequest.Email, registerRequest.UserName, registerRequest.Password);

            if (!created)
                return BadRequest(new { message = "Username or email already exists" });

            return Ok(new { message = "User created successfully" });
        }

        [HttpPost("addFavorite")]
        public IActionResult AddMovieToFavorites([FromBody] FavoriteRequest request)
        {
            bool added = _userDao.AddMovieToFavorites(request.UserId, request.MovieId);
            if (!added)
                return BadRequest(new { message = "Failed to add favorite" });
            return Ok(new { message = "Favorite added successfully" });
        }

        [HttpPost("isFavorite")]
        public IActionResult IsFavorite([FromBody] FavoriteRequest request)
        {
            bool isFav = _userDao.IsMovieFavorite(request.UserId, request.MovieId);
            return Ok(new { isFavorite = isFav });
        }

        [HttpPost("removeFavorite")]
        public IActionResult RemoveMovieFromFavorites([FromBody] FavoriteRequest request)
        {
            bool removed = _userDao.RemoveMovieFromFavorites(request.UserId, request.MovieId);
            if (!removed)
                return BadRequest(new { message = "Failed to remove favorite" });
            return Ok(new { message = "Favorite removed successfully" });
        }

        [HttpPost("update-avatar")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UpdateAvatar([FromForm] AvatarUploadRequest request)
        {
            if (request.Avatar == null)
                return BadRequest("No file uploaded");

            var imagesPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "images");
            if (!Directory.Exists(imagesPath))
                Directory.CreateDirectory(imagesPath);

            var filePath = Path.Combine(imagesPath, request.Avatar.FileName);
            using var stream = new FileStream(filePath, FileMode.Create);
            await request.Avatar.CopyToAsync(stream);

            _userDao.UpdateAvatar(request.UserId, "/images/" + request.Avatar.FileName);
            return Ok(new { AvatarUrl = "/images/" + request.Avatar.FileName });
        }


    }
}
