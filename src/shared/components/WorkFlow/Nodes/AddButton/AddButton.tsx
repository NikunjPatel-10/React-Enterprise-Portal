import React from 'react';
import styles from './AddButton.module.css';
import {  AddCircular2 } from '../../../../utilities/assets/shared.assets';


const AddButton: React.FC<any> = ({ position, nodeId, onClick }) => {
    const getPositionClass = () => {
        switch (position) {
            case 'top':
                return styles.top;
            case 'right':
                return styles.right;
            case 'bottom':
                return styles.bottom;
            default:
                return '';
        }
    };

    return (
        <div 
            className={`${styles.addButton} ${getPositionClass()}`} 
            onClick={onClick}
        >
            <img src={AddCircular2} height={28} width={28}/>
        </div>
    );
};

export default AddButton;