import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import movieApi from "../api/movieApi";
import categoryApi from "../api/categoryApi";
import countryApi from "../api/countryApi";
import episodeApi from "../api/episodeApi";
import { DetailMovie } from "../models/DetailMovie";
import { Category } from "../models/Category";
import { Country } from "../models/Country";
import { Episode } from "../models/Episode";
import "../assets/css/UpdateStyle.css";

const UpdateMovie: React.FC = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Data từ API
  const [movie, setMovie] = useState<DetailMovie | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [episodes, setEpisodes] = useState<Episode[]>([]);

  // Form data
  const [formData, setFormData] = useState({
    title: "",
    originName: "",
    description: "",
    releaseDate: "",
    duration: 0,
    posterUrl: "",
    thumbUrl: "",
    trailerUrl: "",
    type: "single",
    countryId: 0,
    chieurap: false,
    isVip: false,
    categoryIds: [] as number[],
  });

  // 🔹 Load dữ liệu ban đầu
  useEffect(() => {
    const fetchData = async () => {
      if (!movieId) return;

      try {
        setLoading(true);
        setError(null);

        // Gọi song song tất cả API
        const [movieRes, categoriesRes, countriesRes, episodesRes] = await Promise.all([
          movieApi.getMovieDetail(parseInt(movieId)),
          categoryApi.getAll(),
          countryApi.getAll(),
          episodeApi.getByMovieId(parseInt(movieId)),
        ]);

        setMovie(movieRes);
        setCategories(categoriesRes);
        setCountries(countriesRes);
        setEpisodes(episodesRes);

        // Tìm countryId từ countryName
        const country = countriesRes.find((c) => c.name === movieRes.countryName);

        // Tìm categoryIds từ categoryNames
        const selectedCategoryIds = movieRes.categories
          ?.map((catName) => categoriesRes.find((c) => c.name === catName)?.id)
          .filter((id): id is number => id !== undefined) || [];

        // Điền dữ liệu vào form
        setFormData({
          title: movieRes.title,
          originName: movieRes.originName,
          description: movieRes.description,
          releaseDate: new Date(movieRes.releaseDate).toISOString().split("T")[0],
          duration: movieRes.duration,
          posterUrl: movieRes.posterUrl,
          thumbUrl: movieRes.thumbUrl,
          trailerUrl: movieRes.trailerUrl,
          type: movieRes.type,
          countryId: country?.id || 0,
          chieurap: movieRes.chieurap,
          isVip: movieRes.isVip,
          categoryIds: selectedCategoryIds,
        });
      } catch (err) {
        console.error("Lỗi khi tải dữ liệu phim:", err);
        setError("Không thể tải thông tin phim. Vui lòng thử lại.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [movieId]);

  // 🔹 Xử lý thay đổi input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (name === "duration") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else if (name === "countryId") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // 🔹 Xử lý chọn thể loại
  const handleCategoryChange = (categoryId: number) => {
    setFormData((prev) => {
      const isSelected = prev.categoryIds.includes(categoryId);
      return {
        ...prev,
        categoryIds: isSelected
          ? prev.categoryIds.filter((id) => id !== categoryId)
          : [...prev.categoryIds, categoryId],
      };
    });
  };

  // 🔹 Xử lý submit form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!movieId) return;

    // Validation
    if (!formData.title || !formData.originName || !formData.countryId) {
      setError("Vui lòng điền đầy đủ thông tin bắt buộc!");
      return;
    }

    if (formData.categoryIds.length === 0) {
      setError("Vui lòng chọn ít nhất một thể loại!");
      return;
    }

    try {
      setSaving(true);
      setError(null);

      await movieApi.updateMovie(parseInt(movieId), formData);

      alert("Cập nhật phim thành công!");
      navigate("/movies");
    } catch (err) {
      console.error("Lỗi khi cập nhật phim:", err);
      setError("Không thể cập nhật phim. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="update-movie-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p className="loading-text">Đang tải thông tin phim...</p>
        </div>
      </div>
    );
  }

  // Error state (không có dữ liệu)
  if (error && !movie) {
    return (
      <div className="update-movie-container">
        <div className="loading-container">
          <p style={{ color: "#c62828", fontSize: 18, marginBottom: 20 }}>{error}</p>
          <button onClick={() => navigate("/movies")} className="btn-back">
            ← Quay lại danh sách
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="update-movie-container">
      {/* Header */}
      <div className="update-movie-header">
        <h2>📝 Cập nhật phim: {movie?.title}</h2>
        <button onClick={() => navigate("/movies")} className="btn-back">
          ← Quay lại
        </button>
      </div>

      {/* Error Alert */}
      {error && <div className="error-alert">{error}</div>}

      {/* Form */}
      <form onSubmit={handleSubmit} className="update-movie-form">
        <div className="form-grid">
          {/* Cột trái */}
          <div>
            <div className="form-group">
              <label className="required">Tên phim (Tiếng Việt)</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="form-control"
                placeholder="Nhập tên phim bằng tiếng Việt"
                required
              />
            </div>

            <div className="form-group">
              <label className="required">Tên gốc</label>
              <input
                type="text"
                name="originName"
                value={formData.originName}
                onChange={handleChange}
                className="form-control"
                placeholder="Nhập tên gốc của phim"
                required
              />
            </div>

            <div className="form-group">
              <label>Mô tả</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="form-control"
                placeholder="Nhập mô tả nội dung phim..."
                rows={5}
              />
            </div>

            <div className="form-group">
              <label className="required">Loại phim</label>
              <select name="type" value={formData.type} onChange={handleChange} className="form-control" required>
                <option value="single">Phim lẻ</option>
                <option value="series">Phim bộ</option>
                <option value="tvshows">TV Show</option>
                <option value="hoathinh">Hoạt hình</option>
              </select>
            </div>

            <div className="form-group">
              <label className="required">Quốc gia</label>
              <select name="countryId" value={formData.countryId} onChange={handleChange} className="form-control" required>
                <option value={0}>-- Chọn quốc gia --</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="required">Ngày phát hành</label>
              <input
                type="date"
                name="releaseDate"
                value={formData.releaseDate}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>

            <div className="form-group">
              <label>Thời lượng (phút)</label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                className="form-control"
                placeholder="Ví dụ: 120"
                min={0}
              />
            </div>
          </div>

          {/* Cột phải */}
          <div>
            <div className="form-group">
              <label>URL Poster</label>
              <input
                type="text"
                name="posterUrl"
                value={formData.posterUrl}
                onChange={handleChange}
                className="form-control"
                placeholder="https://example.com/poster.jpg"
              />
              {formData.posterUrl && (
                <div className="poster-preview">
                  <img src={formData.posterUrl} alt="Poster Preview" />
                </div>
              )}
            </div>

            <div className="form-group">
              <label>URL Thumbnail</label>
              <input
                type="text"
                name="thumbUrl"
                value={formData.thumbUrl}
                onChange={handleChange}
                className="form-control"
                placeholder="https://example.com/thumb.jpg"
              />
            </div>

            <div className="form-group">
              <label>URL Trailer</label>
              <input
                type="text"
                name="trailerUrl"
                value={formData.trailerUrl}
                onChange={handleChange}
                className="form-control"
                placeholder="https://youtube.com/watch?v=..."
              />
            </div>

            <div className="form-group">
              <label className="required">Thể loại</label>
              <div className="categories-grid">
                {categories.map((category) => (
                  <label
                    key={category.id}
                    className={`category-checkbox ${formData.categoryIds.includes(category.id) ? "selected" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.categoryIds.includes(category.id)}
                      onChange={() => handleCategoryChange(category.id)}
                    />
                    {category.name}
                  </label>
                ))}
              </div>
            </div>

            <label className={`toggle-checkbox ${formData.chieurap ? "checked" : ""}`}>
              <input
                type="checkbox"
                name="chieurap"
                checked={formData.chieurap}
                onChange={handleChange}
              />
              🎬 Đang chiếu rạp
            </label>

            <label className={`toggle-checkbox ${formData.isVip ? "checked" : ""}`}>
              <input
                type="checkbox"
                name="isVip"
                checked={formData.isVip}
                onChange={handleChange}
              />
              ⭐ Phim VIP
            </label>
          </div>
        </div>

        {/* Danh sách tập phim */}
        {episodes.length > 0 && (
          <div className="episodes-section">
            <h3>📺 Danh sách tập phim ({episodes.length} tập)</h3>
            <div className="episodes-list">
              {episodes.map((ep) => (
                <div key={ep.id} className="episode-item">
                  <strong>{ep.title}</strong>
                  <span className="episode-meta">
                    {ep.sub} • {ep.quality}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Submit Button */}
        <div className="form-actions">
          <button type="submit" className="btn-submit" disabled={saving}>
            {saving ? (
              <>
                <span>⏳</span>
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <span>💾</span>
                <span>Cập nhật phim</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateMovie;