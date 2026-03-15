using Microsoft.AspNetCore.Mvc;
using MovieAPI.DAO;
using MoviesApi.Models;

namespace MovieAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MovieController : ControllerBase
    {
        private readonly MovieDao _movieDao;

        public MovieController(MovieDao movieDao)
        {
            _movieDao = movieDao;
        }

        [HttpGet("lazy")]
        public IActionResult GetMoviesLazy(int offset = 0, int limit = 20)
        {
            var movies = _movieDao.GetMoviesLazy(offset, limit);
            return Ok(movies);
        }

        [HttpGet("lazy/{type}")]
        public IActionResult GetMoviesByType(string type, int offset = 0, int limit = 20)
        {
            var movies = _movieDao.GetMoviesByType(type, offset, limit);
            return Ok(movies);
        }

        [HttpGet("{id}")]
        public IActionResult GetMovieById(int id) => Ok(_movieDao.GetMovieById(id));


        [HttpGet("sameCategoryMovies")]
        public IActionResult GetMovieSameCategory(int id, int offset = 0, int limit = 20)
        {
            var movies = _movieDao.GetMovieSameCategory(id, offset, limit);
            return Ok(movies);
        }

        [HttpGet("trailer/{id}")]
        public IActionResult GetMovieTrailer(int id) => Ok(_movieDao.GetTrailerByMovieId(id));

        [HttpGet("search")]
        public IActionResult SearchMoviesByKeyword([FromQuery] string keyword, int offset = 0, int limit = 20)
        {
            var movies = _movieDao.SearchMoviesByKeyword(keyword, offset, limit);
            return Ok(movies);
        }

        [HttpGet("favorites/{userId}")]
        public IActionResult GetMovieFavorites(int userId, [FromQuery] int? cursor = null, [FromQuery] int limit = 20)
        {
            var movies = _movieDao.GetFavoriteMovies(userId, cursor, limit);
            return Ok(movies);
        }

        [HttpGet("item/{id}")]
        public IActionResult GetMovieItem(int id)
        {
            var movie = _movieDao.GetMovieItem(id);
            if (movie == null) return NotFound();
            return Ok(movie);
        }

        [HttpGet("items")]
        public IActionResult GetMoviesByIds([FromQuery] int[] movieIds)
        {
            var movies = _movieDao.GetMovieItems(movieIds);
            return Ok(movies);
        }

        [HttpGet("cateId/{id}")]
        public IActionResult GetMovieByCategoryId(int id, int? cursor = null, int limit = 20)
        {
            var movies = _movieDao.GetMovieByCategoryId(id, cursor, limit);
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
            var movies = _movieDao.FilterMovies(categoryId, countryId, year, type, cursor, limit);
            return Ok(movies);
        }



        [HttpPost]
        public IActionResult AddMovie(Movie movie)
        {
            _movieDao.AddMovie(movie);
            return Ok("Added successfully");
        }

        [HttpPut("{id}")]
        public IActionResult UpdateMovie(int id, Movie movie)
        {
            movie.MovieId = id;
            _movieDao.UpdateMovie(movie);
            return Ok("Updated successfully");
        }

        [HttpDelete("{id}")]
        public IActionResult DeleteMovie(int id)
        {
            _movieDao.DeleteMovie(id);
            return Ok("Deleted successfully");
        }
    }
}
