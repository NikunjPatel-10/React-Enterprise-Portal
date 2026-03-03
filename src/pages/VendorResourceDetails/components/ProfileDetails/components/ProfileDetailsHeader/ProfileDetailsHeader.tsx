import React from 'react';
import styles from './ProfileDetailsHeader.module.css';
import Button from '../../../../../../shared/components/Buttons/Button';
import { InfoCircle } from '../../../../../../shared/utilities/assets/shared.assets';
import StatusTag from '../../../../../../shared/components/StatusTag/StatusTag';
import Tooltip from '../../../../../../shared/components/Tooltip/Tooltip';


interface ProfileDetailsHeaderProps {
  name: string;
  customerId: string;
  custID: string;
  status:{
    label: string;
    description?: string;
  }
}

const ProfileDetailsHeader: React.FC<ProfileDetailsHeaderProps> = ({

  name,
  customerId,
  custID,
  status,
}) => {
  return (
    <div className={styles.profileDetailsHeader}>
      <div className={styles.profileDetailsHeaderLeft}>
        {/* <img src={PROFILE} alt="avatar" className={styles.profileDetailsHeaderAvatar} /> */}
        <div className={styles.profileDetailsHeaderInfo}>
          <div className={styles.profileDetailsHeaderName}>Customer Details <StatusTag status={status.label}>
                        {status.description && (
                          <Tooltip content={status.description} position="bottom-left">
                            <img src={InfoCircle} alt="Info" />
                          </Tooltip>
                        )}
                      </StatusTag></div>
          
          <div className={styles.profileDetailsHeaderGst}>
           <span className={styles.profileDetailsCustomerName}>{name}</span> | Customer code / ID <span>{custID}</span>
          </div>
        </div>
      </div>

      <div  className={styles.profileDetailsHeaderRight}>
        <Button variant="secondary"> Edit Details</Button>
      </div>
    </div>
  );
};

export default ProfileDetailsHeader;