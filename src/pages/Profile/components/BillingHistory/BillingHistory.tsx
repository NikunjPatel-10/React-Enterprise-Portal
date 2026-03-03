import  { useState } from "react";
import "./BillingHistory.css";
import PaymentHistoryTable from "../../../../shared/components/Table/components/PaymentHistoryTable/PaymentHistoryTable";
import PaymentHistoryHeader from "../../../../shared/components/Table/components/PaymentHistoryTable/PaymentHistoryHeader/PaymentHistoryHeader";
import Pagination from "../../../../shared/components/Pagination/Pagination";
import Tabs from "../../../../shared/components/Tab/Tabs";
import { useSearchParams } from "react-router-dom";
import InvoiceHeader from "../../../../shared/components/Table/components/InvoiceTable/InvoiceHeader/InvoiceHeader";
import InvoiceTable from "../../../../shared/components/Table/components/InvoiceTable/InvoiceTable";
export const dummyPayments = [
  {
    Important: false,
    TransactionID: "#TRNSCNID001",
    Amount: 48000,
    PaymentMethod: "**** 3821 (Visa)",
    Date: "12 Feb 2023 11:00:00 AM",
    Status: "Successful",
  },
  {
    Important: true,
    TransactionID: "#TRNSCNID002",
    Amount: 32000,
    PaymentMethod: "**** 5742 (Mastercard)",
    Date: "13 Feb 2023 10:30:00 AM",
    Status: "Failed",
  },
  {
    Important: false,
    TransactionID: "#TRNSCNID003",
    Amount: 15000,
    PaymentMethod: "**** 9981 (Visa)",
    Date: "14 Feb 2023 02:15:00 PM",
    Status: "Successful",
  },
  {
    Important: false,
    TransactionID: "#TRNSCNID004",
    Amount: 29000,
    PaymentMethod: "**** 2233 (UPI)",
    Date: "15 Feb 2023 09:00:00 AM",
    Status: "Successful",
  },
  {
    Important: true,
    TransactionID: "#TRNSCNID005",
    Amount: 8700,
    PaymentMethod: "**** 6677 (Visa)",
    Date: "16 Feb 2023 04:45:00 PM",
    Status: "Failed",
  },
  {
    Important: false,
    TransactionID: "#TRNSCNID006",
    Amount: 12450,
    PaymentMethod: "**** 4912 (Mastercard)",
    Date: "17 Feb 2023 11:00:00 AM",
    Status: "Successful",
  },
  {
    Important: true,
    TransactionID: "#TRNSCNID007",
    Amount: 76000,
    PaymentMethod: "**** 8855 (Visa)",
    Date: "18 Feb 2023 08:20:00 AM",
    Status: "Successful",
  },
  {
    Important: false,
    TransactionID: "#TRNSCNID008",
    Amount: 59999,
    PaymentMethod: "**** 1111 (UPI)",
    Date: "19 Feb 2023 03:00:00 PM",
    Status: "Failed",
  },
  {
    Important: false,
    TransactionID: "#TRNSCNID009",
    Amount: 40000,
    PaymentMethod: "**** 3421 (Visa)",
    Date: "20 Feb 2023 10:10:00 AM",
    Status: "Successful",
  },
  {
    Important: true,
    TransactionID: "#TRNSCNID010",
    Amount: 25800,
    PaymentMethod: "**** 7890 (Mastercard)",
    Date: "21 Feb 2023 05:30:00 PM",
    Status: "Successful",
  },
];
const dummyInvoiceData = [
  {
    Important: true,
    InvoiceID: "INV-0425-1001",
    Amount: 48000,
    PeriodCovered: "Apr 15 - May 14",
    InvoiceDate: "12 March 2023",
    Status: "Pending",
  },
  {
    Important: false,
    InvoiceID: "INV-0425-1002",
    Amount: 48000,
    PeriodCovered: "Apr 15 - May 14",
    InvoiceDate: "12 March 2023",
    Status: "Failed",
  },
  {
    Important: true,
    InvoiceID: "INV-0425-1003",
    Amount: 48000,
    PeriodCovered: "Apr 15 - May 14",
    InvoiceDate: "12 March 2023",
    Status: "Paid",
  },
  {
    Important: false,
    InvoiceID: "INV-0425-1004",
    Amount: 52000,
    PeriodCovered: "May 15 - Jun 14",
    InvoiceDate: "15 April 2023",
    Status: "Pending",
  },
  {
    Important: true,
    InvoiceID: "INV-0425-1005",
    Amount: 45000,
    PeriodCovered: "Jun 15 - Jul 14",
    InvoiceDate: "20 May 2023",
    Status: "Paid",
  },
  {
    Important: false,
    InvoiceID: "INV-0425-1006",
    Amount: 49000,
    PeriodCovered: "Jul 15 - Aug 14",
    InvoiceDate: "25 June 2023",
    Status: "Failed",
  },
  {
    Important: true,
    InvoiceID: "INV-0425-1007",
    Amount: 51000,
    PeriodCovered: "Aug 15 - Sep 14",
    InvoiceDate: "30 July 2023",
    Status: "Pending",
  },
  {
    Important: false,
    InvoiceID: "INV-0425-1008",
    Amount: 47000,
    PeriodCovered: "Sep 15 - Oct 14",
    InvoiceDate: "5 September 2023",
    Status: "Paid",
  },
  {
    Important: true,
    InvoiceID: "INV-0425-1009",
    Amount: 50000,
    PeriodCovered: "Oct 15 - Nov 14",
    InvoiceDate: "10 October 2023",
    Status: "Failed",
  },
  {
    Important: false,
    InvoiceID: "INV-0425-1010",
    Amount: 46000,
    PeriodCovered: "Nov 15 - Dec 14",
    InvoiceDate: "15 November 2023",
    Status: "Pending",
  },
];
const BillingHistory = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get("billingType") || "Payment History";

  const handleTabChange = (label) => {
    searchParams.set("billingType", label);
    setSearchParams(searchParams);
  };

  const totalPages = Math.ceil(dummyPayments.length / rowsPerPage);

  const paginatedData = dummyPayments.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );
console.log("acitve tab", activeTab)
  return (
    <>
      <div className="billing-tabs">
        <Tabs
          tabs={[{ label: "Payment History" }, { label: "Invoice" }]}
          paramKey="billingType"
          onTabChange={handleTabChange}
        />
      </div>

      {activeTab == "Payment History" ? (
        <div className="paymentHistoryListWrapper">
          <PaymentHistoryHeader />
          <PaymentHistoryTable data={paginatedData} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(newRows) => {
              setRowsPerPage(newRows);
              setCurrentPage(1); // reset to first page when changing rows per page
            }}
          />
        </div>
      ) : (
        <div className="paymentHistoryListWrapper">
          <InvoiceHeader />
          <InvoiceTable data={dummyInvoiceData} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            rowsPerPage={rowsPerPage}
            onPageChange={setCurrentPage}
            onRowsPerPageChange={(newRows) => {
              setRowsPerPage(newRows);
              setCurrentPage(1); // reset to first page when changing rows per page
            }}
          />
        </div>
      )}
    </>
  );
};

export default BillingHistory;
