using Microsoft.EntityFrameworkCore;

namespace Shop_P41.Services
{
    public interface IReviewService
    {
        public Task<IEnumerable<Review>> GetAllReviewsAsync();
        public Task<Review> GetReviewByIdAsync(int id);
        public Task<Review> CreateReviewAsync(Review review);
        public Task<Review> UpdateReviewAsync(int id, Review review);
        public Task<Review> DeleteReviewAsync(int id);
    }

    public class ReviewService : IReviewService
    {
        private readonly ShopContext _context;
        public ReviewService(ShopContext context)
        {
            _context = context;
        }

        public async Task<Review> CreateReviewAsync(Review review)
        {
            if (review != null)
            {
                await _context.Reviews.AddAsync(review);
                await _context.SaveChangesAsync();
                return review;
            }
            throw new Exception("Review is null");
        }

        public async Task<Review> DeleteReviewAsync(int id)
        {
            var review = await _context.Reviews.FindAsync(id);
            if (review != null)
            {
                _context.Reviews.Remove(review);
                await _context.SaveChangesAsync();
                return review;
            }
            throw new Exception("Review not found ...");
        }

        public async Task<IEnumerable<Review>> GetAllReviewsAsync()
            => await _context.Reviews
                .Include(r => r.Product)
                .Include(r => r.User)
                .ToListAsync();

        public async Task<Review> GetReviewByIdAsync(int id)
        {
            var review = await _context.Reviews.FindAsync(id);
            if (review != null)
            {
                return review;
            }
            throw new Exception("Review not found ...");
        }

        public async Task<Review> UpdateReviewAsync(int id, Review review)
        {
            var reviewForUpdate = await _context.Reviews.FindAsync(id);
            if (reviewForUpdate != null)
            {
                reviewForUpdate.Comment = review.Comment;
                reviewForUpdate.Rating = review.Rating;
                reviewForUpdate.ProductId = review.ProductId;
                await _context.SaveChangesAsync();
                return reviewForUpdate;
            }
            throw new Exception("Review not found ...");
        }
    }
}
