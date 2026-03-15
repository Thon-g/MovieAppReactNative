import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import movieApi from "../api/movieApi";
import categoryApi from "../api/categoryApi";
import countryApi from "../api/countryApi";
import { Category } from "../models/Category";
import { Country } from "../models/Country";

const DetailMovie: React.FC = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();

  // State cho form
  const [formData, setFormData] = useState({
    movieId: 0,
    title: "",
    originName: "",
    description: "",
    releaseDate: "",
    duration: 0,
    posterUrl: "",
    thumbUrl: "",
    trailerUrl: "",
    type: "single",
    chieurap: false,
    isVip: false,
    countryName: "",
  });

  const [categories, setCategories] = useState<Category[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountryId, setSelectedCountryId] = useState<number>(0);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<number[]>([]);
  const [movieCategories, setMovieCategories] = useState<string[]>([]); // Lưu tên categories từ API
  
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load dữ liệu chi tiết phim
  useEffect(() => {
    const fetchMovieDetail = async () => {
      if (!movieId) return;
      
      setLoading(true);
      try {
        const data = await movieApi.getMovieDetail(parseInt(movieId));
        console.log("📦 Dữ liệu phim:", data);
        

        setFormData({
          movieId: data.movieId,
          title: data.title,
          originName: data.originName,
          description: data.description,
          releaseDate: data.releaseDate ? new Date(data.releaseDate).toISOString().split("T")[0] : "",
          duration: data.duration,
          posterUrl: data.posterUrl,
          thumbUrl: data.thumbUrl,
          trailerUrl: data.trailerUrl,
          type: data.type,
          chieurap: data.chieurap,
          isVip: data.isVip,
          countryName: data.countryName,
        });

        // Lưu categories từ API
        if (data.categories) {
          setMovieCategories(data.categories);
        }

        // Load categories và countries
        const [catRes, countryRes] = await Promise.all([
          categoryApi.getAll(),
          countryApi.getAll(),
        ]);
        setCategories(catRes);
        setCountries(countryRes);

        // Tìm countryId từ countryName
        const country = countryRes.find((c) => c.name === data.countryName);
        if (country) {
          setSelectedCountryId(country.id);
        }

        // Lưu categories từ API nếu có
        if (data.categories && data.categories.length > 0) {
          setMovieCategories(data.categories);
          
          // Tìm categoryIds từ categoryNames
          const categoryIds = categories
            .filter((cat) => data.categories!.includes(cat.name)) // dấu ! chắc chắn có
            .map((cat) => cat.id);
          setSelectedCategoryIds(categoryIds);
        }

      } catch (err) {
        console.error("❌ Lỗi khi tải chi tiết phim:", err);
        alert("Không thể tải thông tin phim!");
      } finally {
        setLoading(false);
      }
    };

    fetchMovieDetail();
  }, [movieId]);

  // Xử lý thay đổi input
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (name === "duration") {
      setFormData((prev) => ({ ...prev, [name]: parseInt(value) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Xử lý chọn quốc gia
  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const countryId = parseInt(e.target.value);
    setSelectedCountryId(countryId);
    
    const country = countries.find((c) => c.id === countryId);
    if (country) {
      setFormData((prev) => ({ ...prev, countryName: country.name }));
    }
  };

  // Xử lý chọn category (nhiều lựa chọn)
  const handleCategoryChange = (categoryId: number) => {
    setSelectedCategoryIds((prev) => {
      const exists = prev.includes(categoryId);
      return exists ? prev.filter((id) => id !== categoryId) : [...prev, categoryId];
    });
  };

  // Submit form cập nhật
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // Chuẩn bị dữ liệu để gửi lên API
      const updateData = {
        ...formData,
        countryId: selectedCountryId,
        categoryIds: selectedCategoryIds,
      };

      console.log("💾 Dữ liệu cập nhật:", updateData);

      // Gọi API cập nhật phim (cần implement trong movieApi)
      // await movieApi.updateMovie(parseInt(movieId!), updateData);
      
      alert("Cập nhật phim thành công!");
      navigate("/movies");
    } catch (err) {
      console.error("❌ Lỗi khi cập nhật phim:", err);
      alert("Lỗi khi cập nhật phim!");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: "40px", textAlign: "center" }}>
        <h3>⏳ Đang tải dữ liệu phim...</h3>
      </div>
    );
  }

  return (
    <div className="admin-movie-detail-page" style={{ padding: "20px", maxWidth: "1200px", margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2>✏️ Cập nhật phim: {formData.originName}</h2>
        <button
          onClick={() => navigate("/movies")}
          style={{
            padding: "8px 16px",
            backgroundColor: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          ← Quay lại
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
          {/* Cột trái */}
          <div>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Tiêu đề:
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Tên gốc:
              </label>
              <input
                type="text"
                name="originName"
                value={formData.originName}
                onChange={handleInputChange}
                required
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Mô tả:
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={6}
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Ngày phát hành:
              </label>
              <input
                type="text"
                name="releaseDate"
                value={formData.releaseDate}
                onChange={handleInputChange}
                placeholder="YYYY-MM-DD"
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Thời lượng (phút):
              </label>
              <input
                type="number"
                name="duration"
                value={formData.duration}
                onChange={handleInputChange}
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                URL Poster:
              </label>
              <input
                type="url"
                name="posterUrl"
                value={formData.posterUrl}
                onChange={handleInputChange}
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
              {formData.posterUrl && (
                <img
                  src={formData.posterUrl}
                  alt="Poster Preview"
                  style={{ marginTop: "10px", width: "150px", height: "auto", borderRadius: "4px" }}
                />
              )}
            </div>
          </div>

          {/* Cột phải */}
          <div>
            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                URL Thumbnail:
              </label>
              <input
                type="url"
                name="thumbUrl"
                value={formData.thumbUrl}
                onChange={handleInputChange}
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                URL Trailer:
              </label>
              <input
                type="url"
                name="trailerUrl"
                value={formData.trailerUrl}
                onChange={handleInputChange}
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              />
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Loại phim:
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleInputChange}
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              >
                <option value="single">Phim lẻ</option>
                <option value="series">Phim bộ</option>
                <option value="tvshows">TV Show</option>
                <option value="hoathinh">Hoạt hình</option>
              </select>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Quốc gia:
              </label>
              <select
                name="countryId"
                value={selectedCountryId}
                onChange={handleCountryChange}
                required
                style={{ width: "100%", padding: "8px", borderRadius: "4px", border: "1px solid #ccc" }}
              >
                <option value={0}>-- Chọn quốc gia --</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Thể loại:
              </label>
              <div
                style={{
                  maxHeight: "200px",
                  overflowY: "auto",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  padding: "10px",
                  backgroundColor: "#f9f9f9",
                }}
              >
                {categories.map((category) => (
                  <div key={category.id} style={{ marginBottom: "5px" }}>
                    <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        checked={selectedCategoryIds.includes(category.id)}
                        onChange={() => handleCategoryChange(category.id)}
                        style={{ marginRight: "8px" }}
                      />
                      {category.name}
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  name="chieurap"
                  checked={formData.chieurap}
                  onChange={handleInputChange}
                  style={{ marginRight: "8px" }}
                />
                <span style={{ fontWeight: "bold" }}>🎬 Chiếu rạp</span>
              </label>
            </div>

            <div style={{ marginBottom: "15px" }}>
              <label style={{ display: "flex", alignItems: "center", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  name="isVip"
                  checked={formData.isVip}
                  onChange={handleInputChange}
                  style={{ marginRight: "8px" }}
                />
                <span style={{ fontWeight: "bold" }}>⭐ VIP</span>
              </label>
            </div>
          </div>
        </div>

        {/* Hiển thị các thể loại đã chọn */}
        {selectedCategoryIds.length > 0 && (
          <div style={{ marginTop: "20px", padding: "10px", backgroundColor: "#f0f0f0", borderRadius: "4px" }}>
            <strong>Thể loại đã chọn:</strong>{" "}
            {selectedCategoryIds
              .map((id) => categories.find((c) => c.id === id)?.name)
              .filter(Boolean)
              .join(", ")}
          </div>
        )}

        <div style={{ marginTop: "30px", textAlign: "center", display: "flex", gap: "10px", justifyContent: "center" }}>
          <button
            type="button"
            onClick={() => navigate("/movies")}
            style={{
              padding: "12px 30px",
              backgroundColor: "#6c757d",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "16px",
              cursor: "pointer",
            }}
          >
            ❌ Hủy
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "12px 30px",
              backgroundColor: "#28a745",
              color: "white",
              border: "none",
              borderRadius: "4px",
              fontSize: "16px",
              cursor: saving ? "not-allowed" : "pointer",
              opacity: saving ? 0.6 : 1,
            }}
          >
            {saving ? "⏳ Đang lưu..." : "💾 Cập nhật phim"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DetailMovie;