import React from "react";

interface FilterDropdownProps {
  options: string[];
  onSelect: (value: string) => void;
  label?: string;
}

const FilterDropdown: React.FC<FilterDropdownProps> = ({ options, onSelect, label }) => {
  return (
    <div style={{ marginBottom: 20 }}>
      {label && <span style={{ marginRight: 8 }}>{label}</span>}
      <select
        onChange={(e) => onSelect(e.target.value)}
        style={{ padding: 8, fontSize: 14 }}
      >
        <option value="">Tất cả</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
    </div>
  );
};

export default FilterDropdown;
