import React, { useState } from "react";

interface SearchBarProps {
  onSearch: (keyword: string) => void;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch }) => {
  const [keyword, setKeyword] = useState("");

  const handleSearch = () => {
    onSearch(keyword);
  };

  const handleEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div style={{ display: "flex", marginBottom: 20 }}>
      <input
        type="text"
        placeholder="Tìm theo tên phim..."
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
        onKeyDown={handleEnter}
        style={{ flex: 1, padding: 8, fontSize: 14 }}
      />
      <button
        onClick={handleSearch}
        style={{
          padding: "8px 16px",
          marginLeft: 8,
          backgroundColor: "#007bff",
          color: "#fff",
          border: "none",
          cursor: "pointer",
        }}
      >
        Tìm
      </button>
    </div>
  );
};

export default SearchBar;
