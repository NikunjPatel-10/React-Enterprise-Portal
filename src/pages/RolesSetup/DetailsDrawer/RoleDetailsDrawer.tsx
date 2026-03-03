import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './RoleDetailsDrawer.module.css';
import { CloseCircle, PencilOutline } from './../../../shared/utilities/assets/shared.assets';
import { ROUTES } from '../../../core/utilities/constants/routes.tsx';

interface NodeData {
  id: string;
  type: 'group' | 'role';
  groupName?: string;
  groupCode?: string;
  roleName?: string;
  parentName?: string;
  /** optional – used only for groups */
  childNames?: string[];
  /** any extra description you may pass from the tree */
  description?: string;
}

interface DetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  nodeData?: NodeData | null;
}

const DetailsDrawer: React.FC<DetailsDrawerProps> = ({
  isOpen,
  onClose,
  nodeData,
}) => {
  const navigate = useNavigate();

  if (!isOpen || !nodeData) return null;

  const isGroup = nodeData.type === 'group';

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        {/* ---------- HEADER ---------- */}
        <div className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>
            {isGroup ? 'Role Group Details' : 'Role Details'}
          </h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <img src={CloseCircle} height={24} alt="close" />
          </button>
        </div>

        {/* ---------- CONTENT ---------- */}
        <div className={styles.drawerContent}>
          {/* ---- Department / Role top line ---- */}
          <div className={styles.departmentInfo}>
            <div>
              <h3 className={styles.departmentName}>
                {isGroup ? nodeData.groupName : nodeData.roleName}
              </h3>
              <p className={styles.designationCount}>
                {isGroup
                  ? `Role group ID: ${nodeData.groupCode ?? nodeData.id}`
                  : `Role ID: ${nodeData.id}`}
              </p>
            </div>

            {/* ---- Edit button (group only) ---- */}
            {isGroup && (
              <div>
                <button
                  className={styles.editButton}
                  onClick={() => {
                    navigate(`${ROUTES.UPDATE_ROLEGROUP}?groupId=${nodeData.id}`);
                  }}
                >
                  Edit <img src={PencilOutline} alt="edit" />
                </button>
              </div>
            )}
          </div>

          {/* ---- Dynamic sections ---- */}
          {isGroup ? (
            <>
              {/* ---- Description (fallback if not provided) ---- */}
              <div className={styles.section}>
                <h4 className={styles.sectionTitle}>Role Group Description</h4>
                <p className={styles.roleDescription}>
                  {nodeData.description ||
                    'No description provided for this role group.'}
                </p>
              </div>

              {/* ---- Assigned child roles / menus ---- */}
              <div className={styles.section}>
                <h4 className={styles.sectionTitle}>Assigned Items</h4>
                {nodeData.childNames && nodeData.childNames.length > 0 ? (
                  <ul className={styles.staticList}>
                    {nodeData.childNames.map((name, idx) => (
                      <li key={idx}>• {name}</li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.roleDescription}>
                    No child items assigned.
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              {/* ---- Role description (you can extend nodeData with a description field) ---- */}
              <div className={styles.section}>
                <h4 className={styles.sectionTitle}>Role Description</h4>
                <p className={styles.roleDescription}>
                  {nodeData.description ||
                    'No description provided for this role.'}
                </p>
              </div>

              {/* ---- Placeholder for future role-specific data ---- */}
              <div className={styles.section}>
                <h4 className={styles.sectionTitle}>Access Control</h4>
                <div className={styles.accessControlBlock}>
                  {/* Add any role-specific fields you receive in nodeData here */}
                  <div className={styles.detailItem}>
                    <div className={styles.detailLabel}>Parent Group</div>
                    <p className={styles.detailValue}>
                      {nodeData.parentName ?? '—'}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default DetailsDrawer;