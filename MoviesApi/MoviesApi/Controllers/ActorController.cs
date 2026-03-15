using Microsoft.AspNetCore.Mvc;
using ActorAPI.DAO;

namespace ActorAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ActorController : ControllerBase
    {
        private readonly ActorDao _actorDao;
        public ActorController(ActorDao actorDao)
        {
            _actorDao = actorDao;
        }

        [HttpGet("ActorByMovieId/{id}")]
        public IActionResult GetActorsByMovieId(int id) => Ok(_actorDao.GetActorsByMovieId(id));
    }
}
