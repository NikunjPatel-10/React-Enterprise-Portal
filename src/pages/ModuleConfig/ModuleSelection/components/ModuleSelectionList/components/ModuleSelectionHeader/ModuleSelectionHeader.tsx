import React, {useState} from 'react';
import './ModuleSelectionHeader.css';
import SearchBar from '../../../../../../../shared/components/Inputs/SearchBar/SearchBar';
import {Collapse, Exapand} from '../../../../../../../shared/utilities/assets/shared.assets';
import Button from '../../../../../../../shared/components/Buttons/Button';
import {BusinessNature} from "../../../../../../../core/utilities/model/BusinessNatureModel.ts";

interface Props {
    isChipsVisible?: boolean;
    isAlertVisible?: boolean;
    message?: boolean;
    messageText?: string;
    isCollapseVisible?: boolean;
    chips?: BusinessNature[];
    selectedChips?: string[];
    onChipClick?: (chip: any) => void;
    onCollapseClick?: () => void;
    collapseAll?: () => void;
    handleAllSelect?: () => void;
    expandAll?: () => void;
    collapsed?: boolean;
    allSelected?: boolean;
    moduleData?: any;
    onSearch: (searchTerm: string) => void; // Required prop for search function
}

const ModuleSelectionHeader: React.FC<Props> = ({
                                                    isChipsVisible = true,
                                                    isAlertVisible = true,
                                                    message = false,
                                                    messageText = '',
                                                    isCollapseVisible = true,
                                                    chips = [],
                                                    selectedChips = [],
                                                    onChipClick,
                                                    onCollapseClick,
                                                    collapsed = true,
                                                    onSearch,
                                                    handleAllSelect,
                                                    moduleData,
                                                    allSelected,
                                                }) => {
    const isChipSelected = (chip: any) => selectedChips.includes(chip);
    const [searchTerm, setSearchTerm] = useState('');
    // Handle search input changes
    const handleSearchChange = (value: string) => {
        setSearchTerm(value);
        onSearch(value); // This will be called for both input and clearing
    };

    return (
        <div className="module-header">
            <div className="header-top">
                <SearchBar
                    searchValue={searchTerm}
                    onChange={handleSearchChange}
                    placeholder="Search for modules or features"
                />
                {isCollapseVisible && (
                    <Button variant="secondary" className="collapse-button" onClick={onCollapseClick}>
                        <p>{collapsed ? 'Expand All' : 'Collapse All'}</p>
                        <img src={collapsed ? Exapand : Collapse} alt={collapsed ? 'Expand' : 'Collapse'}/>
                    </Button>
                )}
            </div>

            {isChipsVisible && (
                <div className="chip-scroll">
                    {chips.map((chip) => (
                        <button
                            key={chip.id}
                            className={`chip ${isChipSelected(chip.id) ? 'active' : ''}`}
                            onClick={() => onChipClick?.(chip.id)}
                        >
                            {chip.name}
                        </button>
                    ))}
                </div>
            )}

            <div style={{justifyContent: 'center', display: 'flex'}}>
                {isAlertVisible && (
                    <div className="info-alert">
                        Pricing is based on a <strong>per-user, per-month model</strong>, meaning you pay a fixed
                        monthly fee for each user accessing the platform. The total cost scales with the number of
                        users, making it flexible and cost-effective.
                    </div>
                )}
                <div className="module-checkbox-container" onClick={handleAllSelect} style={{paddingLeft: '20px',gap: '10px'}}>
                <span className={`custom-checkbox ${allSelected ? "checked" : ""} ${
                    !allSelected ? "indeterminate" : ""
                }`}/>
                    Select All
                </div>
            </div>


            {message && (
                <div className="final-billing-msg">
                    {messageText}
                </div>
            )}
        </div>
    );
};

export default ModuleSelectionHeader;