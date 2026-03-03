import moment from "moment";
import "./DepartmentCardFooter.css";
import React from "react";

interface DepartmentCardFooterProps {
  activity: any;
  onClickTo?: () => void;
}

const DepartmentCardFooter: React.FC<DepartmentCardFooterProps> = ({
  activity,
  onClickTo,
}) => {
  const info = activity.resourceInfoForCard;

  return (
    <div className="activities-footer">
      <div>
        {info.departmentTitle && (
          <div className="activities-footer-user" onClick={onClickTo}>
            {info.departmentTitle}
          </div>
        )}

        {info.departmentCode && (
          <div className="activities-meta"> {info.departmentCode}</div>
        )}
     
      </div>

      <div className="activities-pan-wrapper">
      {info.parentDepartmentTitle && (
          <div className="activities-meta">
            Parent: {info.parentDepartmentTitle}
          </div>
        )}

        {info.contactPersonName && (
          <div className="activities-meta">
            Contact: {info.contactPersonName}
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

export default DepartmentCardFooter;
