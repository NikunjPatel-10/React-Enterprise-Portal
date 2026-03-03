import { useEffect, useState } from "react";
import { Handle, Position } from "@xyflow/react";
import "./customNode.css";

import { EmptyBox2 } from "../../../../shared/utilities/assets/shared.assets";

interface CustomNodeProps {
  data: {
    type: "department" | "designation";
    hasParent: any,
    children?: string[];
    designationCount?: number;
    subDepartmentCount?: number;
    subDesignationCount?: number;
    departmentTitle?: string;
    designationName?: string;
    departmentCode?: string;
    designationCode?: string;
    contactDetails?: {
      contactPersonName?: string;
      emailAddress?: string;
      contactNumber?: {
        countryCode?: string;
        number?: string;
      };
    };
    workingTime: any;
    reportingTo?: string;
    onViewDetails?: (data: any) => void;
  };
  isConnectable: boolean;
  systemUserData: any;
}

const CustomNodeComponent = ({ data, isConnectable, systemUserData }: CustomNodeProps) => {
  const [reportingToName, setReporingToName] = useState<any>({});
  const [reportingToCache, setReportingToCache] = useState<Map<string, any>>(new Map());

  const handleViewDetails = () => {
    if (data.onViewDetails) {
      data.onViewDetails(data);
    }
  };

  useEffect(() => {
    if (systemUserData.length > 0 && data.reportingTo) {
      const responseData = systemUserData.find((item: any) => item.userId === data.reportingTo);
      setReporingToName(responseData);
    }
  }, [systemUserData, data.reportingTo]);

  // Determine if this node has any children
  const hasChildren = (data.subDepartmentCount || 0) > 0 || (data.subDesignationCount || 0) > 0;

  return (
    <div className="custom-node" onClick={handleViewDetails}>
{data.hasParent && (
  <Handle
    type="target"
    position={Position.Top}
    id="target"
    isConnectable={false}
    style={{ backgroundColor: "#7859ED" }}
  />
)}



      <div className="node-badge">
        {data.type === "department" ? "Department" : "Designation"}
      </div>

      <div className="node-detail-button">
        <button onClick={handleViewDetails}>View Details</button>
      </div>

      <div className="node-main">
        <h2 className="node-title">
          {data.type === "department"
            ? data.departmentTitle || "Management"
            : data.designationName || "Position"}
        </h2>
        <div className="node-code">
          {data.type === "department"
            ? data.departmentCode || "002"
            : data.designationCode || "001"}
        </div>
        <div className="node-subtitle">
          {data.type === "department"
            ? `${data.subDepartmentCount || 0} Department${data.subDepartmentCount !== 1 ? "s" : ""
            } | ${data.subDesignationCount || 0} Designation${data.subDesignationCount !== 1 ? "s" : ""
            }`
            : `${data.subDesignationCount || 0} Designation${data.subDesignationCount !== 1 ? "s" : ""
            }`}
        </div>
      </div>

      <div className="node-contact">
        {data.type === "designation" && (
          <div className="contact-item">
            {data.reportingTo &&
              (reportingToName?.name || data.contactDetails?.contactPersonName) ? (
              <>
                <div className="contact-avatar">
                  {data.contactDetails?.contactPersonName?.charAt(0) ||
                    reportingToName?.name?.charAt(0)}
                </div>
                <div className="contact-name">
                  {data.contactDetails?.contactPersonName || reportingToName?.name}
                </div>
              </>
            ) : (
              <div className="no-data">
                <img src={EmptyBox2} height={28} alt="No Data" />
                <span>No Data Found</span>
              </div>
            )}
          </div>
        )}

        {data.type === "department" && (
          <>
            {(data?.contactDetails?.emailAddress || data?.contactDetails?.contactNumber?.number) ? (
              <div className="contact-details">
                {data?.contactDetails?.emailAddress && (
                  <div className="contact-person-name">
                    {data?.contactDetails?.contactPersonName}
                  </div>
                )}
                {data?.contactDetails?.emailAddress && (
                  <div className="contact-email">
                    <span className="contact-icon">✉</span>
                    {data?.contactDetails?.emailAddress}
                  </div>
                )}
                {data?.contactDetails?.contactNumber?.number && (
                  <div className="contact-phone">
                    <span className="contact-icon">📞</span>
                    {data?.contactDetails?.contactNumber?.number}
                  </div>
                )}
              </div>
            ) : (
              <div className="no-data">
                <img src={EmptyBox2} height={28} alt="No Data" />
                <span>No Data Found</span>
              </div>
            )}
          </>
        )}
      </div>

      {/* Conditional Bottom Handle - Only show if node has children */}
      {hasChildren && (
        <Handle
          type="source"
          position={Position.Bottom}
          id="source"
          isConnectable={false}

          style={{ background: "#7859ED" }}
        />
      )}
    </div>
  );
};

export default CustomNodeComponent;