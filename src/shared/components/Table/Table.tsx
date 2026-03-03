"use client";

import { useEffect, useRef, useState } from "react";
import "./Table.css";
import {
  InfoCircle,
  MenuTable,
  RefreshCircle,
  StarFilled,
  Delete,
  Download,
  Eye,
  Pencil,
  StarOutline,
  sort,
  CheckedBox,
} from "../../utilities/assets/shared.assets";
import PopoverMenu from "../Popover/Popover";
import Tooltip from "../Tooltip/Tooltip";
import StatusTag from "../StatusTag/StatusTag";
import EmptyTable from "../EmptyTable/EmptyTable";
import { PopupFormModal } from "../Popups/Popups";

interface DashboardTableProps {
  data: Record<string, string | number | boolean>[];
  onRowClick?: (rowData: Record<string, string | number | boolean>) => void;
  onDelete?: (rowData: Record<string, string | number | boolean>) => void;
  onEdit?: (rowData: Record<string, string | number | boolean>) => void;
  onView?: (rowData: Record<string, string | number | boolean>) => void;
  onDownload?: (rowData: Record<string, string | number | boolean>) => void;
  onRefresh?: (rowData: Record<string, string | number | boolean>) => void;
  isCustomerTable?: boolean;
  isNotesTable?: boolean;
  isDashboardTable?: boolean;
  isDocumentTable?: boolean;
}

const Table = ({
  data,
  onRowClick,
  onDelete,
  onEdit,
  onView,
  onDownload,
  isCustomerTable = false,
  isNotesTable = false,
  isDashboardTable = false,
  isDocumentTable = false,
}: DashboardTableProps) => {
  const [customers, setCustomers] = useState(data);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const [modalType, setModalType] = useState<"accept" | "reject" | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);




 const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);// Refs for each row
const [rowHeights, setRowHeights] = useState<number[]>([]);  // Heights of each row



//This useEffect updates the row heights state
useEffect(() => {
  const newHeights = rowRefs.current.map(row => row?.offsetHeight || 0);
  setRowHeights(newHeights);
}, [customers]); // update when data changes



//function to open form modal
  const handleModalOpen = (type: "accept" | "reject") => {
    setModalType(type);
    setIsModalOpen(true);
  };



//function to close form modal
  const handleModalCancel = () => {
    setIsModalOpen(false);
    setModalType(null);
  };


  //function to handle form submit
  const handleModalFormSubmit = (reason: string) => {
    console.log(`${modalType?.toUpperCase()} Reason:`, reason);
    setIsModalOpen(false);
    setModalType(null);
  };



  if (!data || data.length === 0) {
    return <div className="table-section">No data available</div>;
  }

  const headers = Object.keys(data[0]);


  //function to toggle star or add and remove important
  const toggleStar = (index: number) => {
    const updatedCustomers = [...customers];
    if ("Important" in updatedCustomers[index]) {
      updatedCustomers[index].Important = !updatedCustomers[index].Important;
      setCustomers(updatedCustomers);
    }
  };


  //function to handle row click
  const handleRowClick = (
    rowData: Record<string, string | number | boolean>
  ) => {
    console.log(" hadle Row clicked:", rowData);
    if (onRowClick) {
      onRowClick(rowData);
    }
  };


  //function to check if row is active 
  const isRowActive = (index: number) => {
    return hoveredRow === index || popoverOpenRow === index;
  };


  //function to render action icons
  const renderActionIcons = (
    rowData: Record<string, string | number | boolean>,
    index: number
  ) => {
    if (isDashboardTable) {
      return (
        <>

      {/* Popover Menu if dashboard table */}
          <PopoverMenu
            position="left"
            onOpenChange={(isOpen: boolean) => {
              setPopoverOpenRow(isOpen ? index : null);
            }}
            trigger={
              <button className="menu-button">
                <img
                  src={RefreshCircle}
                  alt="More"
                  className="table-menu-icon"
                />
              </button>
            }
            // onOpenChange={(open) => setPopoverOpen(open)}
          >
            <div
              onClick={(e) => {
                handleModalOpen("accept");
                console.log("accept nitto  clicmd ");
                e.stopPropagation();
              }}
            >
              <img src={CheckedBox} alt="Edit" className="table-menu-icon" />{" "}
              Accept
            </div>
            <div onClick={() => handleModalOpen("reject")}>
              <img src={Delete} alt="View" className="table-menu-icon" /> Reject
            </div>
          </PopoverMenu>

          {/* <PopoverMenu for Actions */}
          <PopoverMenu
            position="left"
            trigger={
              <button className="menu-button">
                <img src={MenuTable} alt="More" className="table-menu-icon" />
              </button>
            }
            onOpenChange={(isOpen: boolean) => {
              setPopoverOpenRow(isOpen ? index : null);
              console.log("Popover open state:", isOpen, "Row index:", index);
            }}
          >
            <div
              onClick={() => {
                onEdit?.(rowData);
                console.log("edit clicked");
              }}
            >
              <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
            </div>
            <div onClick={() => onView?.(rowData)}>
              <img src={Eye} alt="View" className="table-menu-icon" /> View
            </div>
            <div onClick={() => onDelete?.(rowData)}>
              <img src={Pencil} alt="Delete" className="table-menu-icon" /> Add
              Notes
            </div>
            <div onClick={() => onDelete?.(rowData)}>
              <img src={Pencil} alt="Delete" className="table-menu-icon" /> Add
              Document
            </div>
          </PopoverMenu>
        </>
      );
    }

    if (isCustomerTable) {
      return (
        <PopoverMenu
          position="left"
          trigger={
            <button className="menu-button">
              <img src={MenuTable} alt="More" className="table-menu-icon" />
            </button>
          }
          onOpenChange={(isOpen: boolean) => {
            setPopoverOpenRow(isOpen ? index : null);
          }}
        >
          <div onClick={() => onEdit?.(rowData)}>
            <img src={Pencil} alt="Edit" className="table-menu-icon" /> Edit
          </div>
          <div onClick={() => onView?.(rowData)}>
            <img src={Eye} alt="View" className="table-menu-icon" /> View
          </div>
        </PopoverMenu>
      );
    }

    if (isDocumentTable || isNotesTable) {
      return (
        <>
          {isDocumentTable && (
            <button
              className="menu-button"
              onClick={(e) => {
                e.stopPropagation();
                onDownload?.(rowData);
              }}
            >
              <img src={Download} alt="Download" className="table-menu-icon" />
            </button>
          )}
          <button
            className="menu-button"
            onClick={(e) => {
              e.stopPropagation();
              onView?.(rowData);
            }}
          >
            <img src={Eye} alt="View" className="table-menu-icon" />
          </button>
          <button
            className="menu-button"
            onClick={(e) => {
              e.stopPropagation();
              onEdit?.(rowData);
            }}
          >
            <img src={Pencil} alt="Edit" className="table-menu-icon" />
          </button>
          <button
            className="menu-button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete?.(rowData);
            }}
          >
            <img src={Delete} alt="Delete" className="table-menu-icon" />
          </button>
        </>
      );
    }

    return null;
  };

  return (
    <div className="table-section">
      <PopupFormModal
        title={modalType === "accept" ? "Approve Customer" : "Reject Customer"}
        isActive={isModalOpen}
        onCancel={handleModalCancel}
        onSubmit={handleModalFormSubmit}
        submitText={modalType === "accept" ? "Approve" : "Reject"}
        cancelText="Cancel"
        submitColor={modalType === "accept" ? "#3AA76D" : "#EF4444"}
        cancelColor="#7E22CE"
        maxLength={200}
      />

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              {headers.includes("Important") && (
                <th className="star-column"></th>
              )}
              {headers
                .filter((header) => header !== "Important")
                .map((header) => (
                  <th key={header}>
                    {header === "Date & Time" ? (
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "center",
                          alignItems: "center",
                         
                        }}
                      >
                        {header}
                        <PopoverMenu
                        border={true}
                          position="left"
                          trigger={
                            <button className="menu-button">
                              <img
                                src={sort}
                                alt="More"
                                className="table-menu-icon"
                              />
                            </button>
                          }
                        >
                          <div onClick={() => {}}>
                            Date Added
                          </div>
                          <div onClick={() => {}}>
                      
                            Date Created
                          </div>
                          <div onClick={() => {}}>
                            Date Last Opened
                          </div>
                          <div onClick={() => {}}>
                      
                            Date Modified
                          </div>
                        </PopoverMenu>
                      </div>
                    ) : (
                      header
                        .replace(/([A-Z])/g, " $1")
                        .replace(/^./, (str) => str.toUpperCase())
                    )}
                  </th>
                ))}
            </tr>
          </thead>
          <tbody>
            {
            customers.length > 0 ? 
            customers.map((customer, index) => (
              <tr
                key={index}
                ref={(el) => (rowRefs.current[index] = el)}
                onMouseEnter={() => {
                  if (popoverOpenRow === null) {
                    // Only set hover if no popover is open
                    setHoveredRow(index);
                  }
                }}
                onMouseLeave={() => {
                  if (popoverOpenRow === null) {
                    // Only clear hover if no popover is open
                    setHoveredRow(null);
                  }
                }}
                onClick={() => handleRowClick(customer)}
                className={isRowActive(index) ? "hovered" : ""}
              >
                {headers.includes("Important") && (
                  <td className="star-column">
                    {customer.Important !== undefined && (
                      <span
                        className="star-icon"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStar(index);
                        }}
                      >
                        {customer.Important ? (
                          <img src={StarFilled} alt="Starred" />
                        ) : (
                          <img src={StarOutline} alt="Not Starred" />
                        )}
                      </span>
                    )}
                  </td>
                )}

                {headers
                  .filter((header) => header !== "Important")
                  .map((header) => (
                    <td key={header} className="dashboard-table-cell">
                      {header.toLowerCase() === "status" || header.toLowerCase() === "orderstatus" ? (
                        customer[header] === "Completed" ? (
                          <StatusTag status={String(customer[header])}>
                            <Tooltip
                              content="Customer approved. All the informations are accurate and no corruption present"
                              position="bottom-left"
                            >
                              <img src={InfoCircle} alt="Info" />
                            </Tooltip>
                          </StatusTag>
                        ) : (
                          <StatusTag status={String(customer[header])} />
                        )
                      ) : (
                        customer[header]
                      )}
                    </td>
                  ))}

                <div
                  className={`menu-option ${
                    isRowActive(index) ? "visible" : ""
                  }`}
                  style={{ height: rowHeights[index] || '100%' }}   // Set the height of the menu using rowHeights, or default to 100%
                >
                  {renderActionIcons(customer, index)}
                </div>
              </tr>
            ))
            : 
             <tr>
                <td colSpan={headers.length} className="noData">
                  <EmptyTable />
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
