import React, { useState } from 'react';
import './SearchBar.css';
import { CloseCircle, SearchIcon } from '../../../utilities/assets/shared.assets';

interface SearchBarProps {
  searchValue: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  style?: React.CSSProperties;
  title?: string

}

const SearchBar: React.FC<SearchBarProps> = ({ searchValue, onChange, placeholder = 'Search', className , style ,title }) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handleClear = () => onChange('');

  return (
    <div
      className={`search-bar-wrapper 
        ${isHovered ? 'hovered' : ''}
        ${isFocused ? 'focused' : ''}
        ${searchValue ? 'filled' : ''} ${className} `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{ ...style}}
      title={title}
    >
      <img src={SearchIcon} alt="search"  className="search-icon" />
      <input
        type="text"
        className="search-input"
        value={searchValue}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        placeholder={placeholder}
        
      />
      {searchValue && (
        <button className="clear-button" onClick={handleClear}>
          <img src={CloseCircle} alt="clear" />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
