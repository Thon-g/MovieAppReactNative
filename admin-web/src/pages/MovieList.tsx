import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import movieApi from "../api/movieApi";
import categoryApi from "../api/categoryApi";
import countryApi from "../api/countryApi";
import { Admin_MovieItem } from "../models/MovieItem";
import { Category } from "../models/Category";
import { Country } from "../models/Country";
import "../assets/css/MovieStyle.css";
import SearchBar from "../components/SearchBar";
import FilterDropdown from "../components/FilterDropdown";

const MovieList: React.FC = () => {
  const navigate = useNavigate();
  const [movies, setMovies] = useState<Admin_MovieItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [countries, setCountries] = useState<Country[]>([]);

  const [cursor, setCursor] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const [searchKeyword, setSearchKeyword] = useState("");
  const [filterType, setFilterType] = useState<string>("");
  const [filterCategory, setFilterCategory] = useState<number | undefined>();
  const [filterCountry, setFilterCountry] = useState<number | undefined>();
  const [filterYear, setFilterYear] = useState<number | undefined>();

  const typeMap: Record<string, string> = {
    "Phim lẻ": "single",
    "Phim bộ": "series",
    "TV Show": "tvshows",
    "Hoạt hình": "hoathinh",
  };

  // 🔹 Lấy dữ liệu dropdown category & country
  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [catRes, countryRes] = await Promise.all([
          categoryApi.getAll(),
          countryApi.getAll(),
        ]);
        setCategories(catRes);
        setCountries(countryRes);
      } catch (err) {
        console.error("Lỗi khi tải filter data:", err);
      }
    };
    fetchFilters();
  }, []);

  // 🔹 Gọi API phim theo filter/search
  const loadMovies = async (reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      let data: Admin_MovieItem[] = [];

      // Nếu có search keyword → gọi API tìm kiếm
      if (searchKeyword.trim() !== "") {
        console.log("🔍 Searching with keyword:", searchKeyword);
        const ids = await movieApi.GetMovieByKeyword(searchKeyword);
        if (ids.length > 0) {
          const results = await Promise.all(
            ids.map(async (id) => {
              const list = await movieApi.filterMovies({ cursor: id, limit: 1 });
              return list[0];
            })
          );
          data = results.filter(Boolean);
        } else {
          console.warn("Không tìm thấy phim nào cho keyword:", searchKeyword);
        }
      } else {
        // Nếu không có search → gọi filterMovies
        data = await movieApi.filterMovies({
          categoryId: filterCategory,
          countryId: filterCountry,
          year: filterYear,
          type: filterType,
          cursor: reset ? null : cursor,
          limit: 20,
        });
      }

      console.log("🎬 API trả về phim:", data);

      if (data && data.length > 0) {
        setMovies((prev) => (reset ? data : [...prev, ...data]));
        setCursor(data[data.length - 1].movieId);
        setHasMore(data.length >= 20);
      } else {
        if (reset) setMovies([]);
        setHasMore(false);
      }
    } catch (err) {
      console.error("❌ Lỗi khi load phim:", err);
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Khi thay đổi filter/search → tải lại phim
  useEffect(() => {
    loadMovies(true);
  }, [searchKeyword, filterType, filterCountry, filterCategory, filterYear]);

  // 🔹 Xử lý cập nhật phim
  const handleUpdate = (movieId: number) => {
    navigate(`/movies/update/${movieId}`);
  };

  // 🔹 Xử lý thêm phim mới
  const handleAddMovie = () => {
    navigate("/movies/add");
  };

  // 🔹 Xử lý xóa phim
  const handleDelete = async (movieId: number) => {
    if (window.confirm("Bạn có chắc chắn muốn xóa phim này?")) {
      try {
        // Gọi API xóa phim (cần implement trong movieApi)
        // await movieApi.deleteMovie(movieId);
        console.log("Xóa phim:", movieId);
        // Reload lại danh sách
        loadMovies(true);
      } catch (err) {
        console.error("Lỗi khi xóa phim:", err);
      }
    }
  };

  // 🔹 Danh sách năm để lọc
  const yearOptions = Array.from({ length: 10 }, (_, i) => (2025 - i).toString());

  return (
    <div className="admin-movie-page">
      <h2 className="title">🎬 Danh sách phim</h2>

      <SearchBar onSearch={(keyword) => setSearchKeyword(keyword)} />

      {/* Thanh lọc ngang + Nút thêm phim */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <div className="filter-bar" style={{ display: "flex", gap: 16 }}>
          <FilterDropdown
            label="Loại:"
            options={["Phim lẻ", "Phim bộ", "TV Show", "Hoạt hình"]}
            onSelect={(type) => setFilterType(typeMap[type] || "")}
          />

          <FilterDropdown
            label="Thể loại:"
            options={categories.map((c) => c.name)}
            onSelect={(name) => {
              const category = categories.find((c) => c.name === name);
              setFilterCategory(category?.id);
            }}
          />

          <FilterDropdown
            label="Quốc gia:"
            options={countries.map((c) => c.name)}
            onSelect={(name) => {
              const country = countries.find((c) => c.name === name);
              setFilterCountry(country?.id);
            }}
          />

          <FilterDropdown
            label="Năm:"
            options={yearOptions}
            onSelect={(year) => setFilterYear(parseInt(year))}
          />
        </div>

        {/* Nút thêm phim */}
        <button 
          className="btn btn-primary" 
          onClick={handleAddMovie}
          style={{ 
            padding: "10px 20px", 
            fontSize: "16px",
            backgroundColor: "#007bff",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer"
          }}
        >
          ➕ Thêm phim
        </button>
      </div>

      <div className="table-responsive">
        <table className="table">
          <thead>
            <tr>
              <th>Poster</th>
              <th>Tên phim</th>
              <th>Loại</th>
              <th>Quốc gia</th>
              <th>Ngày phát hành</th>
              <th>Cập nhật</th>
              <th>Xóa</th>
            </tr>
          </thead>
          <tbody>
            {movies.length === 0 && !loading ? (
              <tr>
                <td colSpan={7} style={{ textAlign: "center" }}>
                  Không có phim nào được tìm thấy
                </td>
              </tr>
            ) : (
              movies.map((movie) => (
                <tr key={movie.movieId}>
                  <td>
                    <img
                      src={movie.posterUrl}
                      alt={movie.originName}
                      style={{ width: 80, height: 120, objectFit: "cover" }}
                    />
                  </td>
                  <td>{movie.originName}</td>
                  <td>{movie.type}</td>
                  <td>{movie.countryName}</td>
                  <td>{movie.releaseDate}</td>
                  <td>
                    <button 
                      className="btn btn-light" 
                      onClick={() => handleUpdate(movie.movieId)}
                    >
                      Cập nhật
                    </button>
                  </td>
                  <td>
                    <button 
                      className="btn btn-light" 
                      onClick={() => handleDelete(movie.movieId)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <button className="load-more-btn" onClick={() => loadMovies()} disabled={loading}>
          {loading ? "Đang tải..." : "Tải thêm"}
        </button>
      )}
    </div>
  );
};

export default MovieList;