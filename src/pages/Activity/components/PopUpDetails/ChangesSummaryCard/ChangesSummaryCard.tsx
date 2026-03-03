import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';
import './ChangesSummaryCard.css'
import Overlay from '../../../../../shared/components/Overlay/Overlay';
import { CloseCircle } from '../../../../../shared/utilities/assets/shared.assets';
import { useDispatch } from 'react-redux';
import { fetchActivityById } from '../../../utilities/services/activityService';
import { useSelector } from 'react-redux';
import moment from 'moment';
import ChangeSummaryCardTable from './ChangeSummaryCardTable/ChangeSummaryCardTable';
import { getNameColor, getInitials } from '../../../../../core/utilities/constants/core.constant';




type SummaryPopoverCardProps = {
  isActive: boolean;
  topOffset?: number;
  onClose: () => void;

  activity: any
};

const ChangesSummaryCard: React.FC<SummaryPopoverCardProps> = ({
  isActive,
  topOffset = 0,
  onClose,

  activity
}) => {
  const dispatch = useDispatch()
  useEffect(() => {
    if (activity && isActive) {
      dispatch(fetchActivityById(activity.activityId));
    }
  }, [dispatch, activity, isActive]);

  const getSingleActivityData = useSelector((state) => state.singleActivity.data)


  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismissible={onClose} topOffset={topOffset}>
      <div className="change-summary-container" onClick={(e) => e.stopPropagation()}>
        <div className="change-summary-header">
          <div className="change-summary-author">
              {getSingleActivityData?.userInfo?.userName && (
                      <div
                        className="change-summary-avatar"
                        style={{ backgroundColor: getNameColor(getSingleActivityData?.userInfo?.userName ?? "") }}
                      >
                        {getInitials(getSingleActivityData?.userInfo?.userName ?? "")}
                      </div>
                    )}
            <div>
              <div className="change-summary-name">{getSingleActivityData?.userInfo?.userName}</div>
            </div>
          </div>
          <div className="change-summary-right">
            <button className="change-summary-close" onClick={onClose}>
              <img src={CloseCircle} alt="Close" />
            </button>
            <div className="change-summary-time">  {moment(activity.createdAt).isSame(moment(), 'day')
              ? moment(activity.createdAt).format('hh:mm A')
              : moment(activity.createdAt).isSame(moment().subtract(1, 'day'), 'day')
                ? moment(activity.createdAt).format('hh:mm A')
                : `${moment(activity.createdAt).format('DD MMM YYYY')} | ${moment(activity.createdAt).format('hh:mm A')}`}</div>

          </div>
        </div>


        <div className="change-summary-table">
          <ChangeSummaryCardTable data={getSingleActivityData?.changes?.length > 0 && getSingleActivityData.changes} />
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ChangesSummaryCard;
