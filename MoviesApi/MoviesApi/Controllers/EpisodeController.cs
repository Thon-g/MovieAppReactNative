using EpisodeAPI.DAO;
using Microsoft.AspNetCore.Mvc;

namespace EpisodeAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class EpisodeController : ControllerBase
    {
        private readonly EpisodeDao _episodeDao;
        public EpisodeController(EpisodeDao episodeDao)
        {
            _episodeDao = episodeDao;
        }

        [HttpGet("EpisodeCount/{movieId}")]
        public IActionResult GetEpisodeCount(int movieId) => Ok(_episodeDao.GetEpisodeCount(movieId));

        [HttpGet("EpisodesByMovie/{movieId}")]
        public IActionResult GetEpisodesByMovie(int movieId) => Ok(_episodeDao.GetEpisodesByMovie(movieId));
    }
}
