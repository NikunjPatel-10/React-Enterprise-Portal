import React from 'react';
import styles from './Sidebar.module.css';
import { NODE_OPTIONS } from '../../../utilities/constants/shared.constant';
import Input from '../../Inputs/Input/Input';
import TextArea from '../../Inputs/TextArea/TextArea';
import { Pencil } from '../../../utilities/assets/shared.assets';
import SearchBar from '../../Inputs/SearchBar/SearchBar';
import { useDnD } from '../../../../store/DnDContext';

interface SidebarProps {
  resource: string;
  flowName: string;
  setFlowName: React.Dispatch<React.SetStateAction<string>>;
  flowDescription: string;
  setFlowDescription: React.Dispatch<React.SetStateAction<string>>;
  onNodeClick: (nodeLabel: string) => void;
  handleEditResource?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({
  resource,
  flowName,
  setFlowName,
  flowDescription,
  setFlowDescription,
  onNodeClick,
  handleEditResource,
}) => {
  const [_, setType] = useDnD();

  const onDragStart = (event: React.DragEvent<HTMLDivElement>, nodeLabel: string) => {
    setType(nodeLabel);
    event.dataTransfer.setData('application/reactflow', nodeLabel);
    event.dataTransfer.effectAllowed = 'move';
  };



  const renderActionButtons = (nodes: typeof NODE_OPTIONS) => (
    <div className={styles.actionGrid}>
      {nodes.map((option) => (
        <div
          key={option.id}
          className={styles.actionButton}
          draggable
          onDragStart={(event) => onDragStart(event, option.label)}
          onClick={() => onNodeClick(option.label)}
        >
          <span className={styles.actionIcon}>▶</span>
          {option.label}
        </div>
      ))}
    </div>
  );

  return (
    <div className={styles.container}>
      <div className={styles.section}>
        <h3 className={styles.sectionTitle}>Actions</h3>
        <div className={styles.flowConfig}>
          <div className={styles.formField}>
            <label className={styles.label}>Resource</label>
            <div className={styles.resourceInput}>
              <span>{resource}</span>
              <button className={styles.editButton} onClick={handleEditResource}>
                <img src={Pencil} alt="Edit" />
              </button>
            </div>
          </div>
          <div className={styles.formField}>
            <Input
              label="Name for this Flow"
              type="text"
              placeholder="Enter here"
              value={flowName}
              onChange={(e) => setFlowName(e.target.value)}
            />
          </div>
          <div className={styles.formField}>
            <TextArea
              label="Description"
              placeholder="Enter note here"
              rows={3}
              value={flowDescription}
              onChange={(e) => setFlowDescription(e.target.value)}
            />
          </div>
        </div>

        <div className={styles.searchContainer}>
          <div className={styles.searchWrapper}>
            <SearchBar
              onChange={() => {}}
              searchValue=""
              key="search-nodes"
              placeholder="Search for Actions"
              className={styles.searchBar}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        <div className={styles.actionsContainer}>
          <div className={styles.actionCategory}>
            <h4 className={styles.categoryTitle}>Standard Actions</h4>
            {renderActionButtons(NODE_OPTIONS)}
          </div>

          <div className={styles.actionCategory}>
            <h4 className={styles.categoryTitle}>Other Actions</h4>
            {renderActionButtons(NODE_OPTIONS)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;