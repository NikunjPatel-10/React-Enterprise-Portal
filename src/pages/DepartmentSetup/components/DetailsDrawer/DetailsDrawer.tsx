import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import moment from "moment";
import styles from "./DetailsDrawer.module.css";
import {
  CloseCircle,
  Mail,
  PencilOutline,
  Phone,
  Profile,
} from "../../../../shared/utilities/assets/shared.assets";
import {
  getAllDepartmentAndDesignation,
  getSystemUser,
} from "../../../../shared/utilities/services/shared.service.ts";
import { ROUTES } from "../../../../core/utilities/constants/routes.tsx";


interface ContactNumber {
  countryCode?: string;
  number?: string;
}

interface ContactDetails {
  contactPersonName?: string;
  emailAddress?: string;
  contactNumber?: ContactNumber;
}

interface WorkingTime {
  from?:
  | { hour?: string | number; minute?: string | number; meridiem?: string }
  | string;
  to?:
  | { hour?: string | number; minute?: string | number; meridiem?: string }
  | string;
  totalHours?: string | number;
}

interface Department {
  id: string;
  title: string;
  departmentCode: string;
  parentDepartmentId?: string | null;
  workingFromTime: string;
  workingToTime: string;
  workingHours: number;
  rolesResponsibilities: string;
  contactPersonName: string;
  contactPhone: string;
  contactEmail: string;
  root: boolean;
}

interface Designation {
  id: string;
  name: string;
  designationCode: string;
  parentDesignationId?: string | null;
  parentDepartmentId: string;
  reportingId?: string | null;
  salaryCode: string;
  workingFromTime: string;
  workingToTime: string;
  workingHours: number;
  rolesResponsibilities: string;
  root: boolean;
}

interface NodeData {
  id: string;
  children: string[];
  type: string;
  departmentTitle?: string;
  designationName?: string;
  contactDetails?: ContactDetails;
  reportingTo?: string;
  workingTime?: WorkingTime;
  departmentCode?: string;
  parentId?: string;
  parentDepartmentName?: string;
  rolesAndResponsibilities?: string[];
  subDepartmentNames?: string[];
  subDesignationNames?: string[];
  hrSalaryCode?: string;
  designationCode?: string;
  parentDesignationId?: string;
}

interface DetailsDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  nodeData: NodeData | null;
}

const DetailsDrawer: React.FC<DetailsDrawerProps> = ({
  isOpen,
  onClose,
  nodeData,
}) => {
  const navigate = useNavigate();
  const [reportingTo, setReportingTo] = useState<any>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);


  useEffect(() => {
    if (isOpen) {
      const fetchData = async () => {
        try {
          const response = await getAllDepartmentAndDesignation();
          const res: any = response.data;
          if (res.rcode === 200 && res.rdata) {
            setDepartments(res.rdata.departmentList);
            setDesignations(res.rdata.designationList);
          }
        } catch (error) {
          console.error("Failed to fetch API data:", error);
        }
      };

      fetchData();
    }
  }, [nodeData, isOpen]);

  useEffect(() => {
      const getReportingToData = async () => {
        try {
          const systemUserPayload = {
            searchText: "",
            page: 1,
            size: 30,
          };
          const response = await getSystemUser(systemUserPayload);
          const res = response.data;
          if (res.rcode === 200 && res.rdata) {
            const responseData = res.rdata.find(
              (item: any) => item?.userId === nodeData?.reportingTo
            );
            setReportingTo(responseData);
          }
        } catch (error) {
          console.error("Error fetching reporting data:", error);

        }
      };
      if (nodeData?.reportingTo && isOpen) {
        getReportingToData();
      }
  }, [nodeData?.reportingTo,isOpen]);

  if (
    !isOpen ||
    !nodeData ||
    !["department", "designation"].includes(nodeData.type)
  )
    return null;

  const formatWorkingTime = (timeObj: WorkingTime | undefined) => {
    if (!timeObj) return { from: "N/A", to: "N/A", totalHours: "N/A" };

    const parseTime = (
      time:
        | {
          hour?: string | number;
          minute?: string | number;
          meridiem?: string;
        }
        | string
        | undefined
    ) => {
      if (!time) return "N/A";
      if (typeof time === "string") {
        const parsed = moment(time, ["HH:mm", "hh:mm A", "HH:mm:ss"]);
        return parsed.isValid() ? parsed.format("hh:mm A") : "N/A";
      }
      const hour = String(time.hour || "00").padStart(2, "0");
      const minute = String(time.minute || "00").padStart(2, "0");
      const meridiem = time.meridiem || "AM";
      return `${hour}:${minute} ${meridiem}`.trim();
    };

    const calculateTotalHours = (from: string, to: string) => {
      if (from === "N/A" || to === "N/A") return "N/A";
      const fromTime = moment(from, "hh:mm A");
      const toTime = moment(to, "hh:mm A");
      if (!fromTime.isValid() || !toTime.isValid()) return "N/A";
      let hours = toTime.diff(fromTime, "hours", true);
      if (hours < 0) hours += 24;
      return hours.toFixed(2);
    };

    const from = parseTime(timeObj.from);
    const to = parseTime(timeObj.to);
    const totalHours = timeObj.totalHours
      ? String(timeObj.totalHours)
      : calculateTotalHours(from, to);

    return { from, to, totalHours };
  };

  const workingTime = formatWorkingTime(nodeData.workingTime);

  // Determine parent department name
  let parentDepartmentName = "No data Found";
  if (nodeData.type === "department") {
    const parentDepartment = departments.find(
      (dept) => dept.id === nodeData.parentId
    );
    parentDepartmentName = parentDepartment ? parentDepartment.title : "No data Found";
  } else if (nodeData.type === "designation") {
    // For designations, check if it's a sub-designation
    if (nodeData.parentDesignationId) {
      const parentDesignation = designations.find(
        (des) => des.id === nodeData.parentDesignationId
      );
      if (parentDesignation) {
        const parentDept = departments.find(
          (dept) => dept.id === parentDesignation.parentDepartmentId
        );
        parentDepartmentName = parentDept ? parentDept.title : "No data Found";
      }
    } else {
      const parentDepartment = departments.find(
        (dept) => dept.id === nodeData.parentId
      );
      parentDepartmentName = parentDepartment ? parentDepartment.title : "No data Found";
    }
  }

  // Find parent designation name (for designations only)
  const parentDesignation =
    nodeData.type === "designation" && nodeData.parentDesignationId
      ? designations.find((des) => des.id === nodeData.parentDesignationId)
      : null;
  const parentDesignationName = parentDesignation
    ? parentDesignation.name
    : "No data Found";

  return (
    <div className={styles.drawerOverlay} onClick={onClose}>
      <div className={styles.drawer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.drawerHeader}  >
          <h2 className={styles.drawerTitle}>
            {nodeData.type === "department"
              ? "Department Details"
              : "Designation Details"}
          </h2>
          <button className={styles.closeBtn} onClick={onClose}>
            <img src={CloseCircle} height={24} />
          </button>
        </div>

        <div className={styles.drawerContent}>
          <div>
            <div className={styles.departmentInfo}>
              <div>
                <h1 className={styles.departmentName}>
                  {nodeData.type === "department"
                    ? nodeData.departmentTitle
                    : nodeData.designationName}
                </h1>
                <button
                  className={styles.editButton}
                  onClick={() => {
                    const serializableNodeData = {
                      id: nodeData.id,
                      ...(nodeData.type === "department"
                        ? {
                          departmentTitle: nodeData.departmentTitle,
                          departmentCode: nodeData.departmentCode,
                          parentId: nodeData.parentId,
                          rolesAndResponsibilities:
                            nodeData.rolesAndResponsibilities,
                          contactDetails: {
                            contactPersonName:
                              nodeData.contactDetails?.contactPersonName,
                            emailAddress:
                              nodeData.contactDetails?.emailAddress,
                            contactNumber: {
                              countryCode:
                                nodeData.contactDetails?.contactNumber
                                  ?.countryCode,
                              number:
                                nodeData.contactDetails?.contactNumber
                                  ?.number,
                            },
                          },
                        }
                        : {
                          designationName: nodeData.designationName,
                          designationCode: nodeData.designationCode,
                          parentId: nodeData.parentId,
                          parentDesignationId: nodeData.parentDesignationId,
                          reportingTo: nodeData.reportingTo,
                          hrSalaryCode: nodeData.hrSalaryCode,
                          rolesAndResponsibilities:
                            nodeData.rolesAndResponsibilities,
                        }),
                      workingTime: {
                        from:
                          typeof nodeData.workingTime?.from === "string"
                            ? moment(nodeData.workingTime.from, [
                              "HH:mm",
                              "hh:mm A",
                            ]).isValid()
                              ? {
                                hour: moment(nodeData.workingTime.from, [
                                  "HH:mm",
                                  "hh:mm A",
                                ]).format("hh"),
                                minute: moment(nodeData.workingTime.from, [
                                  "HH:mm",
                                  "hh:mm A",
                                ]).format("mm"),
                                meridiem: moment(nodeData.workingTime.from, [
                                  "HH:mm",
                                  "hh:mm A",
                                ]).format("A"),
                              }
                              : { hour: "10", minute: "00", meridiem: "AM" }
                            : nodeData.workingTime?.from,
                        to:
                          typeof nodeData.workingTime?.to === "string"
                            ? moment(nodeData.workingTime.to, [
                              "HH:mm",
                              "hh:mm A",
                            ]).isValid()
                              ? {
                                hour: moment(nodeData.workingTime.to, [
                                  "HH:mm",
                                  "hh:mm A",
                                ]).format("hh"),
                                minute: moment(nodeData.workingTime.to, [
                                  "HH:mm",
                                  "hh:mm A",
                                ]).format("mm"),
                                meridiem: moment(nodeData.workingTime.to, [
                                  "HH:mm",
                                  "hh:mm A",
                                ]).format("A"),
                              }
                              : { hour: "7", minute: "00", meridiem: "PM" }
                            : nodeData.workingTime?.to,
                        totalHours: nodeData.workingTime?.totalHours,
                      },
                    };
                    navigate(
                      nodeData.type === "department"
                        ? `${ROUTES.EDIT_DEPARTMENT}?departmentId=${nodeData.id}`
                        : `${ROUTES.EDIT_DESIGNATION}?designationId=${nodeData.id}`,
                    );
                  }}
                >
                  Edit <img src={PencilOutline} />
                </button>
              </div>
              <div>
                <div>
                  Parent Department: <span>{parentDepartmentName}</span>
                </div>

              </div>
            </div>
          </div>

          {nodeData.type === "department" && (
            <div
            >
              <h4 className={styles.sectionTitle}>Contact Details</h4>
              <div className={styles.section}>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>
                    <img src={Profile} />
                  </span>
                  <span>
                    {nodeData?.contactDetails?.contactPersonName || "-"}
                  </span>
                </div>
                <div className={styles.contacts}>
                  <div className={styles.contactItem}>
                    <span className={styles.contactIcon}>
                      <img src={Mail} />
                    </span>
                    <span>{nodeData?.contactDetails?.emailAddress || "-"}</span>
                  </div>
                  <div className={styles.contactItem}>
                    <span className={styles.contactIcon}>
                      <img src={Phone} />
                    </span>
                    <span>
                      {nodeData?.contactDetails?.contactNumber
                        ? `  ${nodeData.contactDetails.contactNumber.number || "-"
                        }`
                        : "No data Found"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {nodeData.type === "designation" && (
            <div
            >
              <h4 className={styles.sectionTitle}>Reporting To</h4>
              <div className={styles.section}>
                <div className={styles.contactItem}>
                  <span className={styles.contactIcon}>
                    <img src={Profile} />
                  </span>
                  <span>{reportingTo?.name || "No data Found"}</span>
                </div>
              </div>
            </div>
          )}

          <div className={` ${styles.workingTimeSection}`}>
            <h4 className={styles.sectionTitle}>Working Time</h4>
            <div className={styles.section}>
              <div className={styles.timeRange}>
                <div className={styles.timeItem}>
                  <span className={styles.timeLabel}>From</span>
                  <div className={styles.timeValue}>{workingTime.from}</div>
                </div>
                <div className={styles.timeSeparator}></div>
                <div className={styles.timeItem}>
                  <span className={styles.timeLabel}>To</span>
                  <div className={styles.timeValue}>{workingTime.to}</div>
                </div>
              </div>
              <div className={styles.hoursInfo}>
                <span className={styles.hoursValue}>
                  {workingTime.totalHours} Hours
                </span>
              </div>
            </div>
          </div>

          <div >
            <h4 className={styles.sectionTitle}>
              {nodeData.type === "department"
                ? "Department Details"
                : "Designation Details"}
            </h4>
            <div className={styles.section}>
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>
                  {nodeData.type === "department"
                    ? "Department Code"
                    : "Designation Code"}
                </span>
                <span className={styles.detailValue}>
                  {nodeData.type === "department"
                    ? nodeData.departmentCode
                    : nodeData.designationCode}
                </span>
              </div>
              {nodeData.type !== "department" && (
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>HR Salary Code</span>
                  <span className={styles.detailValue}>
                    {nodeData.hrSalaryCode || "No data Found"}
                  </span>
                </div>
              )}
              {nodeData.type === "designation" && (
                <div className={styles.detailItem}>
                  <span className={styles.detailLabel}>Parent Designation</span>
                  <span className={styles.detailValue}>
                    {parentDesignationName}
                  </span>
                </div>
              )}
              <div className={styles.detailItem}>
                <h4 className={styles.detailLabel}>
                  {nodeData.type === "designation"
                    ? "Job Description"
                    : "Roles and Responsibilities"}
                </h4>
                <div className={styles.responsibilities}>
                  {Array.isArray(nodeData.rolesAndResponsibilities) ? (
                    <ul>
                      {nodeData.rolesAndResponsibilities.map((role, index) => (
                        <li key={index} className={styles.responsibilityText}>
                          {role}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.responsibilityText}>
                      {nodeData.rolesAndResponsibilities || "No data Found"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div>
            <h4 className={styles.sectionTitle}>Sub Departments</h4>
            <div className={styles.section}>
              {Array.isArray(nodeData.subDepartmentNames) &&
                nodeData.subDepartmentNames.length > 0 ? (
                <div >
                  {nodeData.subDepartmentNames.map((sub, index) => (
                    <div key={index} className={styles.subDepartmentItem}>
                      • {sub}
                    </div>
                  ))}
                </div>
              ) : (
                <p> No data Found</p>
              )}
            </div>
          </div>
          <div>
            <h4 className={styles.sectionTitle}>Sub Designations</h4>
            <div className={styles.section}>
              {Array.isArray(nodeData.subDesignationNames) &&
                nodeData.subDesignationNames.length > 0 ? (
                <div className={styles.subDepartments}>
                  {nodeData.subDesignationNames.map((sub, index) => (
                    <div key={index} className={styles.subDepartmentItem}>
                      • {sub}
                    </div>
                  ))}
                </div>
              ) : (
                <p>No data Found</p>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default DetailsDrawer;
