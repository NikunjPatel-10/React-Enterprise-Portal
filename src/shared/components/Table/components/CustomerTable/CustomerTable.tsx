"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./CustomerTable.module.css";
import CustomerTableRow from "./CustomerTableRow/CustomerTableRow";
import PopoverMenu from "../../../Popover/Popover";
import { sort } from "../../../../utilities/assets/shared.assets";
import EmptyTable from "../../../EmptyTable/EmptyTable";

interface Customer {
  Important: boolean;
  ID: string;
  "Customer/Vendor": string;
  Name: string;
  "Nick Name": string;
  "GST No.": string;
  Location: string;
  "Email ID": string;
  "Contact No.": string;
  Balance: number;
  Status: string;
  "Date & Time": string;
}

interface CustomerTableProps {
  data: Customer[];
  onRowClick?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
  onEdit?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
  onView?: (rowData: { customerName: string; email: string; phone: string; status: string; important: boolean }) => void;
}

const dashboardData: Customer[] = [
  {
    Important: true,
    ID: "CUST001",
    "Customer/Vendor": "Customer",
    Name: "John Doe",
    "Nick Name": "Johnny",
    "GST No.": "22ABCDE1234F1Z5",
    Location: "New York",
    "Email ID": "john.doe@example.com",
    "Contact No.": "+1 555-123-4567",
    Balance: 1250.75,
    Status: "Completed",
    "Date & Time": "2025-04-10 10:15:30"
  },
  {
    Important: false,
    ID: "VEND002",
    "Customer/Vendor": "Vendor",
    Name: "Acme Supplies",
    "Nick Name": "Acme",
    "GST No.": "27GHIJK5678L2M9",
    Location: "Chicago",
    "Email ID": "sales@acme.com",
    "Contact No.": "+1 555-987-6543",
    Balance: -3200.5,
    Status: "In Progress",
    "Date & Time": "2025-04-09 14:30:45"
  },
  {
    Important: true,
    ID: "CUST003",
    "Customer/Vendor": "Customer",
    Name: "Sarah Smith",
    "Nick Name": "Sara",
    "GST No.": "33NOPQR9012S3T4",
    Location: "Los Angeles",
    "Email ID": "sarah.smith@example.com",
    "Contact No.": "+1 555-456-7890",
    Balance: 500.0,
    Status: "Cancelled",
    "Date & Time": "2025-04-08 09:20:15"
  },
  {
    Important: false,
    ID: "VEND004",
    "Customer/Vendor": "Vendor",
    Name: "Global Logistics",
    "Nick Name": "Global",
    "GST No.": "29UVWXY3456Z7A8",
    Location: "Houston",
    "Email ID": "info@globallogistics.com",
    "Contact No.": "+1 555-789-0123",
    Balance: -1500.25,
    Status: "Looking for More",
    "Date & Time": "2025-04-07 16:45:00"
  },
  {
    Important: true,
    ID: "CUST005",
    "Customer/Vendor": "Customer",
    Name: "Michael Johnson",
    "Nick Name": "Mike",
    "GST No.": "24BCDEF6789G1H2",
    Location: "Miami",
    "Email ID": "michael.j@example.com",
    "Contact No.": "+1 555-234-5678",
    Balance: 2750.0,
    Status: "Waiting for Approval",
    "Date & Time": "2025-04-06 11:10:20"
  },
  {
    Important: false,
    ID: "VEND006",
    "Customer/Vendor": "Vendor",
    Name: "OfficeMart",
    "Nick Name": "OMart",
    "GST No.": "21LMNOP3456T7U8",
    Location: "Seattle",
    "Email ID": "contact@officemart.com",
    "Contact No.": "+1 555-333-8888",
    Balance: -890.0,
    Status: "Completed",
    "Date & Time": "2025-04-05 13:25:10"
  },
  {
    Important: true,
    ID: "CUST007",
    "Customer/Vendor": "Customer",
    Name: "Emma Brown",
    "Nick Name": "Em",
    "GST No.": "19QRSTU6789V1W2",
    Location: "Boston",
    "Email ID": "emma.brown@example.com",
    "Contact No.": "+1 555-444-9999",
    Balance: 3400.5,
    Status: "In Progress",
    "Date & Time": "2025-04-04 15:40:55"
  },
  {
    Important: false,
    ID: "VEND008",
    "Customer/Vendor": "Vendor",
    Name: "Tech Distributors",
    "Nick Name": "TechDist",
    "GST No.": "30XYZAB1234C5D6",
    Location: "San Francisco",
    "Email ID": "support@techdist.com",
    "Contact No.": "+1 555-555-1111",
    Balance: -2150.75,
    Status: "Cancelled",
    "Date & Time": "2025-04-03 12:00:00"
  },
  {
    Important: true,
    ID: "CUST009",
    "Customer/Vendor": "Customer",
    Name: "Olivia Davis",
    "Nick Name": "Liv",
    "GST No.": "31EFGHI5678J9K0",
    Location: "Denver",
    "Email ID": "olivia.d@example.com",
    "Contact No.": "+1 555-111-2222",
    Balance: 1980.25,
    Status: "Looking for More",
    "Date & Time": "2025-04-02 10:50:30"
  },
  {
    Important: false,
    ID: "VEND010",
    "Customer/Vendor": "Vendor",
    Name: "Fast Courier",
    "Nick Name": "FCourier",
    "GST No.": "17JKLMN8901O2P3",
    Location: "Austin",
    "Email ID": "hello@fastcourier.com",
    "Contact No.": "+1 555-666-7777",
    Balance: -320.0,
    Status: "Waiting for Approval",
    "Date & Time": "2025-04-01 08:35:45"
  }
];

const CustomerTable = ({
  data = dashboardData,
  onRowClick,
  onEdit,
  onView,
}: CustomerTableProps) => {
  const tableHeaders = [
    "",
    "ID",
    "Customer/Vendor",
    "Name",
    "Nick Name",
    "GST No.",
    "Location",
    "Email ID",
    "Contact No.",
    "Balance",
    "Status",
    "Date & Time",
  ];
  const [customers, setCustomers] = useState(data);
  const [popoverOpenRow, setPopoverOpenRow] = useState<number | null>(null);
  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]);
  const [rowHeights, setRowHeights] = useState<number[]>([]);

  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [customers]);


  return (
    <div className={styles.tableSection}>
      <div className={styles.tableContainer}>
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {tableHeaders.map((header, index) => (
                <th key={index} className={index === 0 ? styles.starColumn : ""}>
                  {header === "Date & Time" && (
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <PopoverMenu
                        border={true}
                        position="left"
                        index={-1}
                        trigger={
                          <button className="menu-button">
                            <img
                              src={sort}
                              alt="More"
                              className="table-menu-icon"
                            />
                          </button>
                        }
                        onOpenChange={(isOpen, idx) => {
                          console.log(`Header Popover onOpenChange - isOpen: ${isOpen}, Row: ${idx}, popoverOpenRow: ${popoverOpenRow}`);
                          setPopoverOpenRow(isOpen ? idx : null);
                        }}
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
                  )}
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {
            customers && customers.length > 0 ? 
            customers.map((customer, index) => (
              <CustomerTableRow
                key={index}
                customer={customer}
                index={index}
                rowRefs={rowRefs}
                rowHeights={rowHeights}
                onRowClick={onRowClick}
                onEdit={onEdit}
                onView={onView}
                setCustomers={setCustomers}
                popoverOpenRow={popoverOpenRow}
                setPopoverOpenRow={setPopoverOpenRow}
              />
            ))
            : 
             <td colSpan={tableHeaders.length} className="noData">
            <EmptyTable/>
            </td>
            }
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default CustomerTable;