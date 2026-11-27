using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Shop_P41.Services;

namespace Shop_P41.Controllers.API
{
    [Route("api/[controller]")]
    [ApiController]
    public class APIReviewsController : Controller
    {
        private readonly IReviewService _reviewService;
        public APIReviewsController(IReviewService reviewService)
        {
            _reviewService = reviewService;
        }

        // Читати відгуки можуть адмін і модератор (як і список товарів)
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme, Roles = "admin, Moderator")]
        [HttpGet]
        public async Task<IActionResult> Read()
        {
            var reviews = await _reviewService.GetAllReviewsAsync();
            return Ok(Json(reviews));
        }

        // Додати відгук може будь-який авторизований користувач
        [Authorize(AuthenticationSchemes = JwtBearerDefaults.AuthenticationScheme)]
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] Review review)
        {
            if (ModelState.IsValid)
            {
                var result = await _reviewService.CreateReviewAsync(review);
                return Ok(Json(result));
            }
            return BadRequest(ModelState);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Edit(int id, [FromBody] Review review)
        {
            if (ModelState.IsValid)
            {
                var result = await _reviewService.UpdateReviewAsync(id, review);
                return Ok(Json(result));
            }
            return BadRequest(ModelState);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _reviewService.DeleteReviewAsync(id);
            return Ok(Json(result));
        }
    }
}
