using Microsoft.AspNetCore.Mvc;
using CategoryAPI.DAO;

namespace CategoryAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoryController : ControllerBase
    {
        private readonly CategoryDao _categoryDao;

        public CategoryController(CategoryDao categoryDao)
        {
            _categoryDao = categoryDao;
        }

        [HttpGet]
        public IActionResult GetAllCategories() => Ok(_categoryDao.GetAllCategories());

        [HttpGet("CategoryByMovieId/{id}")]
        public IActionResult GetCategoriesByMovieId(int id) => Ok(_categoryDao.GetCategoriesByMovieId(id));

    }
}
