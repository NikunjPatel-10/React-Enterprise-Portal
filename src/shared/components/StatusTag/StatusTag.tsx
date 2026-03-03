import React from "react";
import "./StatusTag.css";

interface StatusTagProps {
  status?: string;
  children?: React.ReactNode;
}

const StatusTag: React.FC<StatusTagProps> = ({ status, children }) => {
  const statusKey = status?.toLowerCase().replace(/\s/g, "-");

  // const getIconSrc = () => {
  //   switch (status.toLowerCase()) {
  //     case 'completed':
  //       return GreenArrow;
  //     case 'in progress':
  //       return YellowArrow;
  //       case "looking for more":
  //       return YellowArrow;
  //     case 'waiting for approval':
  //       return YellowArrow;
  //     case 'cancelled':
  //       return RedArrow;
  //     default:
  //       return '';
  //   }
  // };
// console.log(statusKey)
  return (
    <div className={`status-tag ${statusKey}`}>
      <span className="status-text">{status}</span>
      {children && children}
  
    </div>
  );
};

export default StatusTag;
