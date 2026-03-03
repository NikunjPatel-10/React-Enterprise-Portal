import React from 'react';
import { useNavigate } from 'react-router-dom';
import styles from './DetailsDrawer.module.css';
import { CloseCircle, PencilOutline } from '../../../../shared/utilities/assets/shared.assets';
import axiosInstance, { endpoints } from '../../../../utils/axios';
import {ROUTES} from "../../../../core/utilities/constants/routes.tsx";

interface NodeData {
  id: string;
  children: string[];
  type: string;
  ledgerHeadName?: string;
  ledgerHeadCode?: string;
  accountNature?: string;
  category?: string;
  isSystemAccount?: boolean;
  sequence?: string;
  parentId?: string;
  activeStatus?: string;
  parentLedgerHeadName?: string;
  subLedgerHeadNames?: string[];
}

interface DetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  nodeData?: NodeData | null;
}

const DetailsDrawer: React.FC<DetailsDrawerProps> = ({ isOpen, onClose, nodeData }) => {
  const navigate = useNavigate();

  if (!isOpen || !nodeData) return null;

  const getSelectedLedgerHeadDataApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.ledgerHeadSetup.getAllLedgerHead}?ledgerHeadId=${nodeData.id}`,
        {
          screenName: 'ledgerHeadSetup',
        }
      );
      const res: any = response.data;
      if (res.rcode === 200) {
        return res.data.rdata[0];
      } else {
        console.error('API returned error code:', res.rcode);
      }
    } catch (error) {
      console.error('Error fetching ledger head data:', error);
    }
  };

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.drawerHeader}>
          <h2 className={styles.drawerTitle}>Ledger Head Details</h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <img src={CloseCircle} height={24} />
          </button>
        </div>

        <div className={styles.drawerContent}>
          <div className={styles.ledgerHeadInfo}>
            <div>
              <div>
                <h3 className={styles.ledgerHeadName}>{nodeData.ledgerHeadName || 'Untitled Ledger Head'}</h3>
                <p className={styles.subLedgerCount}>
                  {nodeData.children?.length || 0} Sub-Ledger Head{nodeData.children?.length !== 1 ? 's' : ''}
                </p>
              </div>
              <div>
                <button
                  className={styles.editButton}
                  onClick={() => {
                    const serializableNodeData = {
                      id: nodeData.id,
                      ledgerHeadName: nodeData.ledgerHeadName,
                      ledgerHeadCode: nodeData.ledgerHeadCode,
                      accountNature: nodeData.accountNature,
                      category: nodeData.category,
                      isSystemAccount: nodeData.isSystemAccount,
                      sequence: nodeData.sequence,
                      parentId: nodeData.parentId,
                      activeStatus: nodeData.activeStatus,
                    };
                    navigate(`${ROUTES.CREATE_LEDGER_HEAD}?ledgerHeadId=${nodeData.id}`, {
                      state: { nodeData: serializableNodeData },
                    });
                  }}
                >
                  Edit <img src={PencilOutline} />
                </button>
              </div>
            </div>
            <div>
              <div>
                Parent Ledger Head: <span>{nodeData.parentLedgerHeadName || 'None'}</span>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Ledger Head Details</h4>
            <div className={styles.ledgerHeadDetails}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Ledger Head Code</span>
                <span className={styles.detailValue}>{nodeData.ledgerHeadCode || 'N/A'}</span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Account Nature</span>
                <span className={styles.detailValue}>{nodeData.accountNature || 'N/A'}</span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Category</span>
                <span className={styles.detailValue}>{nodeData.category || 'N/A'}</span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>System Account</span>
                <span className={styles.detailValue}>{nodeData.isSystemAccount ? 'Yes' : 'No'}</span>
              </div>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Sequence</span>
                <span className={styles.detailValue}>{nodeData.sequence || 'N/A'}</span>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Sub-Ledger Heads</h4>
            {Array.isArray(nodeData.subLedgerHeadNames) && nodeData.subLedgerHeadNames.length > 0 ? (
              <div className={styles.subLedgerHeads}>
                {nodeData.subLedgerHeadNames.map((sub, index) => (
                  <div key={index} className={styles.subLedgerHeadItem}>• {sub}</div>
                ))}
              </div>
            ) : (
              <div className={styles.subLedgerHeads}>No Sub-Ledger Heads</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailsDrawer;