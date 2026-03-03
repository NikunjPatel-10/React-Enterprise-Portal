
import { useState, useEffect, useRef } from 'react';
import { Handle, Position } from '@xyflow/react';
import styles from './CustomNode.module.css';
import { CustomNodeProps } from '../../../../utilities/types/nodeOptions';
import AddButton from '../AddButton/AddButton';
import OptionsPopup from '../OptionsPopup/OptionsPopup';
import { Delete } from '../../../../utilities/assets/shared.assets';

const CustomNode: React.FC<CustomNodeProps & {
  onOpenMenu: (nodeId: string) => void;
  onCloseMenu: () => void;
  isMenuOpen: boolean;
  popupContent: React.ReactNode | null;
  onDeleteNode?: (nodeId: string) => void;
}> = ({
  id,
  data,
  selected,
  onAddNode,
  onOpenMenu,
  onCloseMenu,
  isMenuOpen,
  popupContent,
  onDeleteNode,
}) => {
  const [showOptions, setShowOptions] = useState(false);
  const [showAddButtons, setShowAddButtons] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);

  // Adjust z-index of the parent react-flow__node when popup is open
  useEffect(() => {
    if (nodeRef.current) {
      const parentNode = nodeRef.current.closest('.react-flow__node') as HTMLElement;
      if (parentNode) {
        if (isMenuOpen) {
          parentNode.style.zIndex = '10000';
          console.log(`Set z-index to 10000 for node ${id}`);
        } else {
          parentNode.style.zIndex = '';
          console.log(`Reset z-index for node ${id}`);
        }
      }
    }
  }, [isMenuOpen, id]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        nodeRef.current &&
        !nodeRef.current.contains(event.target as Node) &&
        !event.target.closest(`.${styles.popup}`) &&
        !event.target.closest('.select-dropdown')
      ) {
        setShowOptions(false);
        onCloseMenu();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onCloseMenu]);

  const getPopupPosition = () => {
    if (!nodeRef.current) return { top: '100%', left: '50%', transform: 'translateX(-50%)' };
    const rect = nodeRef.current.getBoundingClientRect();
    const canvasRect = document.querySelector('.react-flow')?.getBoundingClientRect();
    if (!canvasRect) return { top: '100%', left: '50%', transform: 'translateX(-50%)' };

    const spaceBelow = canvasRect.bottom - rect.bottom;
    const spaceRight = canvasRect.right - rect.right;

    return {
      top: spaceBelow > 200 ? '100%' : 'auto',
      bottom: spaceBelow <= 200 ? '100%' : 'auto',
      left: '50%',
      transform: 'translateX(-50%)',
      right: spaceRight < 200 ? '0' : 'auto',
    };
  };

  const labelLines = data.label.split('\n');

  return (
    <div
      ref={nodeRef}
      className={`${styles.customNode} ${selected ? styles.selected : ''}`}
      onMouseEnter={() => setShowAddButtons(true)}
      onMouseLeave={() => setShowAddButtons(false)}
    >
      <Handle type="target" position={Position.Left} />
      <Handle type="source" position={Position.Right} />

      <div className={styles.nodeHeader}>
        <div className={styles.labelContainer}>
          {labelLines.map((line, index) => (
            <span
              key={index}
              className={index === 1 && line.includes('Threshold') ? styles.thresholdLine : styles.labelLine}
            >
              {line}
            </span>
          ))}
          {data.approverSummary && (
            <span className={styles.summaryLine}>
              {data.approverSummary}
            </span>
          )}
        </div>
        <div className={styles.buttonContainer}>
          {data.hasMenu && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onOpenMenu(id);
              }}
              className={styles.threeDotsButton}
            >
              ⋯
            </button>
          )}
          {onDeleteNode && showAddButtons && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteNode(id);
              }}
              className={styles.deleteButton}
            >
              <img src={Delete} alt="Delete Node" />
            </button>
          )}
        </div>
      </div>

      {data.hasPlusIcons && showAddButtons && (
        <>
          <AddButton
            position="top"
            nodeId={id}
            onClick={(e) => {
              e.stopPropagation();
              setShowOptions(true);
            }}
          />
          <AddButton
            position="right"
            nodeId={id}
            onClick={(e) => {
              e.stopPropagation();
              setShowOptions(true);
            }}
          />
          <AddButton
            position="bottom"
            nodeId={id}
            onClick={(e) => {
              e.stopPropagation();
              setShowOptions(true);
            }}
          />
        </>
      )}

      {showOptions && (
        <OptionsPopup
          nodeId={id}
          options={data.options || []}
          onClose={() => setShowOptions(false)}
          onAddNode={onAddNode}
        />
      )}

      {isMenuOpen && popupContent && (
        <div className={styles.popup} style={getPopupPosition()}>
          {popupContent}
        </div>
      )}
    </div>
  );
};

export default CustomNode;
