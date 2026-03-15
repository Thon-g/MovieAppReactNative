namespace MoviesApi.ViewModels
{
    public class AvatarUploadRequest
    {
        public int UserId { get; set; }
        public IFormFile Avatar { get; set; }
    }
}
