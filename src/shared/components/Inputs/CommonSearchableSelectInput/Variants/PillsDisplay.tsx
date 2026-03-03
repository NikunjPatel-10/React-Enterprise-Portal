import { getInitials, getNameColor } from "../../../../../core/utilities/constants/core.constant.ts";

// Change selectedOptions to selectedItems to match the controller
const PillsDisplay = ({ selectedItems = [], search, placeholder, onRemove, inputRef, onSearchChange }: any) => (
    <div className="variant-pills-container variant-container">
        {/* Added optional chaining and default array check */}
        {selectedItems?.map((item: any) => (
            <div key={item.id} className="user-pill">
                <div className="pill-avatar" style={{ backgroundColor: getNameColor(item.name) }}>
                    {getInitials(item.name)}
                </div>
                <span>{item.name}</span>
                <span
                    className="pill-remove"
                    onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
                >
                    ×
                </span>
            </div>
        ))}
        <input
            ref={inputRef}
            className="select-search-input"
            value={search}
            placeholder={selectedItems.length === 0 ? placeholder : "..."}
            onChange={(e) => onSearchChange(e.target.value)}
        />
    </div>
);

export default PillsDisplay;