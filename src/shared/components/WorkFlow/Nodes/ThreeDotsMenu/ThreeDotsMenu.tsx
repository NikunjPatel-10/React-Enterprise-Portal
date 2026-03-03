import React, { useEffect, useRef } from 'react';
import styles from './ThreeDotsMenu.module.css';

interface ThreeDotsMenuProps {
    nodeId: string;
    onClose: () => void;
}

const ThreeDotsMenu: React.FC<ThreeDotsMenuProps> = ({ nodeId, onClose }) => {
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [onClose]);

    return (
        <div 
            ref={menuRef}
            className={styles.threeDotsMenu}
            onClick={(e) => e.stopPropagation()}
        >
            <div className={styles.menuItem}>Edit</div>
            <div className={styles.menuItem}>Delete</div>
            <div className={styles.menuItem}>Settings</div>
        </div>
    );
};

export default ThreeDotsMenu;