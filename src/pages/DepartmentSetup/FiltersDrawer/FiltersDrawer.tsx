import React, { useEffect } from 'react';
import Input from '../../../shared/components/Inputs/Input/Input';
import Button from '../../../shared/components/Buttons/Button';
import styles from './FilterDrawer.module.css'
import { CloseCircle } from '../../../shared/utilities/assets/shared.assets';

interface FiltersDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const FiltersDrawer: React.FC<FiltersDrawerProps> = ({ isOpen, onClose }) => {
    useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen) return null;
  if (!isOpen) return null;

  return (
    <div className={styles.filtersOverlay} onClick={onClose}>
      <div className={styles.filtersDrawer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.filtersHeader}>
          <h2 className={styles.filtersTitle}>Filters</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <img src={CloseCircle} height={23}/>
          </button>
        </div>
        <div className={styles.filtersContent}>
          <div className={styles.filterSection}>
            <Input placeholder="Contact Person Name"  />
            <Input placeholder="Name"  />
            <Input placeholder="Has the keywords"  />
            <Input placeholder="Doesn't have keywords"  />
          </div>
          <div className={styles.filterActions}>
            <Button variant="secondary" onClick={onClose}>Cancel</Button>
            <Button variant="primary" onClick={onClose}>Apply Filter</Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FiltersDrawer;