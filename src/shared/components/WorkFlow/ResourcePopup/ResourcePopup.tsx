import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import Overlay from '../../../../shared/components/Overlay/Overlay';
import Button from '../../../../shared/components/Buttons/Button';

import './ResourcePopup.css';
import SearchBar from '../../Inputs/SearchBar/SearchBar';
import { ArrowDown } from '../../../utilities/assets/shared.assets';
import {STRINGS} from "../../../../core/utilities/constants/strings.tsx";

type ResourcePopupProps = {
  isActive: boolean;
  onClose: () => void;
  onSelectResource: (resource: string) => void;
};

export  const  ResourcePopup: React.FC<ResourcePopupProps> = ({
  isActive,
  onClose,
  onSelectResource,
}) => {
  const [selectedResource, setSelectedResource] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [expandedSections, setExpandedSections] = useState<{[key: string]: boolean}>({
    'Entry Setup': true,
    'Purchase': false,
    'Sales': false,
    'Finance': false,
    'Reports': false,
  });

  useEffect(() => {
    if (isActive) {
      setSelectedResource('');
      setSearchTerm('');
    }
  }, [isActive]);

  const categories = [
    {
      name: 'Entry Setup',
      options: ['Customer', 'Vendor', 'Products', 'Employees'],
    },
    {
      name: 'Purchase',
      options: ['Purchase Order', 'Purchase Invoice', 'Purchase Return'],
    },
    {
      name: 'Sales',
      options: ['Sales Order', 'Sales Invoice', 'Sales Return'],
    },
    {
      name: 'Finance',
      options: ['Journal Entry', 'Payment', 'Receipt'],
    },
    {
      name: 'Reports',
      options: ['Financial Reports', 'Inventory Reports', 'Sales Reports'],
    },
  ];

  const toggleSection = (sectionName: string) => {
    setExpandedSections(prev => ({
      ...prev,
      [sectionName]: !prev[sectionName]
    }));
  };

const handleSelect = (resource: string, e: React.MouseEvent) => {
  e.stopPropagation(); // Stop event from bubbling up to the category header
  setSelectedResource(resource);
};

  const handleStartWorkflow = () => {
    if (selectedResource) {
      onSelectResource(selectedResource);
      onClose();
    }
  };

  // if (!isActive) return null;

  const filteredCategories = categories.map(category => ({
    ...category,
    options: category.options.filter(option =>
      option.toLowerCase().includes(searchTerm.toLowerCase())
    )
  })).filter(category => category.options.length > 0);

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onClose}>
      <div className="resource-popup" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="resource-header">
          <h3 className="resource-title">{STRINGS.CHOOSE_RESOURCE_FROM_HERE}</h3>
          
          {/* Search Input */}
         
            <div  className="resource-search">
<SearchBar
         onChange={setSearchTerm}
         searchValue={searchTerm}
         placeholder={STRINGS.SEARCH_HERE}
    
         />
    
            </div>
         
        </div>

        {/* Content */}
        <div className="resource-content">
          {filteredCategories.map((category) => (
            <div key={category.name} className="resource-category">
              {/* Category Header */}
              <button
                onClick={() => toggleSection(category.name)}
                className="category-header"
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
     <span className="category-name">{category.name}</span>
                {expandedSections[category.name] ? (
             <img src={ArrowDown} style={{transform: 'rotate(180deg)' }}/>
                ) : ( <img src={ArrowDown}/>
                )}
         
                </div>
           

              {/* Category Options */}
              {expandedSections[category.name] && (
                <div className="category-options">
               
                    <div className="entry-setup-options">
                      {category.options.map((option) => (
                        <button
                          key={option}
                          onClick={(e) => handleSelect(option,e)}
                          className={`entry-setup-pill ${
                            selectedResource === option ? 'selected' : ''
                          }`}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
               
                </div>
              )}
                   </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="resource-actions">
          <Button variant="secondary" onClick={() => window.location.href ="/"}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleStartWorkflow}
            disabled={!selectedResource}
          >
            {STRINGS.START_CREATING_WORK_FLOW}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

