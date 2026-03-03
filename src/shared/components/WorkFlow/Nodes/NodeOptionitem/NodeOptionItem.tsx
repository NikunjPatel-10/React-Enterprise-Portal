import React, { useState } from 'react';
import styles from './NodeOptionItem.module.css';
import { FormValues, NodeOptionItemProps } from '../../../../utilities/types/nodeOptions';

const NodeOptionItem: React.FC<NodeOptionItemProps> = ({ option, nodeId, onClose, onAddNode }) => {
    const [showForm, setShowForm] = useState(false);
    const [formValues, setFormValues] = useState<FormValues>({
        name: option.label,
        description: ''
    });

    const handleAddNode = () => {
        onAddNode(nodeId, option, option.hasForm ? formValues : undefined);
        onClose();
    };

    if (showForm) {
        return (
            <div className={styles.formContainer}>
                <div className={styles.formField}>
                    <input
                        type="text"
                        value={formValues.name}
                        onChange={(e) => setFormValues({...formValues, name: e.target.value})}
                        placeholder="Node name"
                        className={styles.formInput}
                    />
                </div>
                <div className={styles.formField}>
                    <textarea
                        value={formValues.description}
                        onChange={(e) => setFormValues({...formValues, description: e.target.value})}
                        placeholder="Description"
                        rows={2}
                        className={styles.formTextarea}
                    />
                </div>
                <div className={styles.formButtons}>
                    <button 
                        onClick={() => setShowForm(false)} 
                        className={styles.cancelButton}
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleAddNode} 
                        className={styles.addButton}
                    >
                        Add
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div
            className={styles.optionItem}
            onMouseEnter={(e) => {
                (e.currentTarget).style.backgroundColor = '#f3f4f6';
            }}
            onMouseLeave={(e) => {
                (e.currentTarget).style.backgroundColor = 'transparent';
            }}
            onClick={() => {
                if (option.hasForm) {
                    setShowForm(true);
                } else {
                    handleAddNode();
                }
            }}
        >
            <span>{option.icon}</span>
            <span>{option.label}</span>
        </div>
    );
};

export default NodeOptionItem;