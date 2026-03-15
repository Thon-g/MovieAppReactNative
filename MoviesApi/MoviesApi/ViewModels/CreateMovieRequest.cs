using System.ComponentModel.DataAnnotations;

namespace MoviesApi.ViewModels
{
    public class CreateMovieRequest
    {
        [Required(ErrorMessage = "Tên phim là bắt buộc")]
        [StringLength(255)]
        public string Title { get; set; }

        [Required(ErrorMessage = "Tên gốc là bắt buộc")]
        [StringLength(255)]
        public string OriginName { get; set; }

        public string Description { get; set; }

        [Required(ErrorMessage = "Ngày phát hành là bắt buộc")]
        public DateTime ReleaseDate { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "Thời lượng phải lớn hơn hoặc bằng 0")]
        public int Duration { get; set; }

        [StringLength(500)]
        public string PosterUrl { get; set; }

        [StringLength(500)]
        public string ThumbUrl { get; set; }

        [StringLength(500)]
        public string TrailerUrl { get; set; }

        [Required(ErrorMessage = "Loại phim là bắt buộc")]
        [StringLength(50)]
        public string Type { get; set; }

        [Required(ErrorMessage = "Quốc gia là bắt buộc")]
        [Range(1, int.MaxValue, ErrorMessage = "Vui lòng chọn quốc gia")]
        public int CountryId { get; set; }

        public bool Chieurap { get; set; }

        public bool IsVip { get; set; }

        [Required(ErrorMessage = "Phải chọn ít nhất một thể loại")]
        [MinLength(1, ErrorMessage = "Phải chọn ít nhất một thể loại")]
        public List<int> CategoryIds { get; set; }
    }

    public class CreateMovieResponse
    {
        public bool Success { get; set; }
        public string Message { get; set; }
        public int MovieId { get; set; }
    }
}
