import moment from "moment";
import "./DesignationCardFooter.css";
import React from "react";

interface DesignationCardFooterProps {
  activity: any;
  onClickTo?: () => void;
}

const DesignationCardFooter: React.FC<DesignationCardFooterProps> = ({
  activity,
  onClickTo,
}) => {
  const info = activity.resourceInfoForCard;

  return (
    <div className="activities-footer">
      <div>
        {info.designationName && (
          <div className="activities-footer-user" onClick={onClickTo}>
            {info.designationName}
          </div>
        )}

        {info.designationCode && (
          <div className="activities-meta">Code: {info.designationCode}</div>
        )}

      

       
      </div>

      <div className="activities-pan-wrapper">
      {info.parentDepartmentTitle && (
          <div className="activities-meta">
            Department: {info.parentDepartmentTitle}
          </div>
        )}

        {info.parentDesignationName && (
          <div className="activities-meta">
             Reports To: {info.parentDesignationName}
          </div>
        )}
        <span>
          {`${moment(activity.createdAt).format("DD MMM YYYY")} | ${moment(
            activity.createdAt
          ).format("hh:mm A")}`}
        </span>
      </div>
    </div>
  );
};

export default DesignationCardFooter;
