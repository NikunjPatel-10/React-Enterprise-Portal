import React, { useEffect, useRef } from 'react';

import styles from './OptionsPopup.module.css';
import NodeOptionItem from '../NodeOptionitem/NodeOptionItem';

interface Option {
    id: string;
    // Add other option properties as needed
    [key: string]: any;
}

interface OptionsPopupProps {
    nodeId: string;
    options: Option[];
    onClose: () => void;
    onAddNode: (nodeId: string, option: Option) => void;
}

const OptionsPopup: React.FC<OptionsPopupProps> = ({ nodeId, options, onClose, onAddNode }) => {
    const popupRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div 
            ref={popupRef}
            className={styles.optionsPopup}
            onClick={(e) => e.stopPropagation()}
        >
      
            {options.map((option) => (
                <NodeOptionItem 
                    key={option.id}
                    option={option}
                    nodeId={nodeId}
                    onClose={onClose}
                    onAddNode={onAddNode}
                />
            ))}
        </div>
    );
};

export default OptionsPopup;