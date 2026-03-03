import React, { useState, useEffect, useRef } from 'react';
import './AutoSuggestInput.css';
import { CloseCircle, SearchIcon } from '../../../utilities/assets/shared.assets';

interface SearchBarProps {
  searchValue: string;
  onChange: (value: string) => void;
  onSelectSuggestion?: (suggestion: string) => void;
  onCreateNew?: (newItem: string) => void;
  suggestions?: string[];
  customTags?: string[];
  placeholder?: string;
  minCharsForSuggestions?: number;
}

const AutoSuggestSearchBar: React.FC<SearchBarProps> = ({
  searchValue,
  onChange,
  onSelectSuggestion,
  onCreateNew,
  suggestions = [], customTags = [],
  placeholder = 'Search',
  minCharsForSuggestions = 1,
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [filteredSuggestions, setFilteredSuggestions] = useState<string[]>([]);
  const searchBarRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Filter suggestions based on input
    if (searchValue.length >= minCharsForSuggestions) {
      const filtered = suggestions.filter(suggestion =>
        suggestion.toLowerCase().includes(searchValue.toLowerCase())
      );
      setFilteredSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [searchValue, suggestions, minCharsForSuggestions]);

  useEffect(() => {
    // Close suggestions when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (searchBarRef.current && !searchBarRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleClear = () => {
    onChange('');
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleSuggestionClick = (suggestion: string) => {
    onChange(suggestion);
    onSelectSuggestion?.(suggestion);
    setShowSuggestions(false);
    inputRef.current?.focus();
  };

  const handleCreateNew = () => {
    if (searchValue.trim() && onCreateNew) {
      onCreateNew(searchValue.trim());
      setShowSuggestions(false);
      inputRef.current?.focus();
    }
  };

  const handleInputFocus = () => {
    setIsFocused(true);
    if (searchValue.length >= minCharsForSuggestions) {
      setShowSuggestions(true);
    }
  };
  const suggestionRefs = useRef<(HTMLLIElement | null)[]>([]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (showSuggestions && filteredSuggestions.length === 0 && searchValue.trim()) {
        handleCreateNew();
      } else if (showSuggestions && filteredSuggestions.length > 0) {
        handleSuggestionClick(filteredSuggestions[0]);
      }
    }

    if (e.key === 'Tab') {
      if (showSuggestions && filteredSuggestions.length > 0) {
        e.preventDefault(); // stop default tab navigation

        // focus the first item in the list
        const firstItem = suggestionRefs.current[0];
        if (firstItem) {
          firstItem.focus();
        }
      }
    }
  };


  return (
    <div className="autosuggest-container" ref={searchBarRef}>
      <div
        className={`autosuggest-wrapper 
          ${isHovered ? 'hovered' : ''}
          ${isFocused ? 'focused' : ''}
          ${searchValue ? 'filled' : ''}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <img src={SearchIcon} alt="search" className="search-icon" />
        <input
          ref={inputRef}
          type="text"
          className="search-input"
          value={searchValue}
          onChange={(e) => onChange(e.target.value)}
          onFocus={handleInputFocus}
          onBlur={() => setIsFocused(false)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
        />
        {searchValue && (
          <button className="clear-button" onClick={handleClear}>
            <img src={CloseCircle} alt="clear" />
          </button>
        )}
      </div>

      {showSuggestions && (
          <div className="suggestions-container">

            {/* Show filtered suggestions first */}
            <ul className="suggestions-list">
              {filteredSuggestions.map((suggestion, index) => (
                  <li
                      key={`${suggestion}-${index}`}
                      className="suggestion-item"
                      ref={(el) => (suggestionRefs.current[index] = el)}
                      tabIndex={0}
                      onClick={() => handleSuggestionClick(suggestion)}
                  >
                    {suggestion}
                  </li>
              ))}
            </ul>


            {/* Show Create New even if filteredSuggestions > 0 */}
            {searchValue.trim() &&
                ![...suggestions, ...customTags].some(
                    item =>
                        item.trim().toLowerCase() === searchValue.trim().toLowerCase()
                ) && (
                    <button
                        className="create-new-button"
                        onClick={handleCreateNew}
                        onMouseDown={(e) => e.preventDefault()}
                    >
                      {searchValue.trim()} <span>{" (Create new)"}</span>
                    </button>
                )}

            {/* If exact match exists, show "already mapped" */}
            {searchValue.trim() &&
                [...customTags].some(
                    item =>
                        item.trim().toLowerCase() === searchValue.trim().toLowerCase()
                ) && (
                    <div className="create-new-button">
                      {searchValue.trim()} <span>{" is already mapped."}</span>
                    </div>
                )}

          </div>
      )}

    </div>
  );
};

export default AutoSuggestSearchBar;