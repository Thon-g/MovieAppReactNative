using CountryAPI.DAO;
using Microsoft.AspNetCore.Mvc;

namespace CountryAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CountryController : ControllerBase
    {
        private readonly CountryDao _countryDao;
        public CountryController(CountryDao countryDao)
        {
            _countryDao = countryDao;
        }

        [HttpGet]
        public IActionResult GetAll() => Ok(_countryDao.GetAll());

        [HttpGet("CountryByMovieId/{id}")]
        public IActionResult GetCountriesByMovieId(int id) => Ok(_countryDao.GetCountriesByMovieId(id));
    }
}
