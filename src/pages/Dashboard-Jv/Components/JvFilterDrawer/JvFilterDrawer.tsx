import React, { useEffect, useState } from "react";
import "./JvFilterDrawer.css";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import Button from "../../../../shared/components/Buttons/Button";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import SearchableSelectInput from "../../../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import { getSystemUser } from "../../../../shared/utilities/services/shared.service";
import Input from "../../../../shared/components/Inputs/Input/Input";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import DateRangePicker from "../../../../shared/components/DateRangePicker/DateRangePicker";
import moment from "moment/moment";

interface FilterSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  createdById: string;
  onApplyFilters: (filters: JvFilterPayload) => void;
  initialFilters?: JvFilterPayload;
  systemUsersData:string[]
}

interface Option {
  value: string;
  label: string;
}

interface JvFilterPayload {
  createdByName: string;
  ledgerAccountId?: string;
  narration?: string;
  srNo?: string;
  startAmount?: number | string;
  endAmount?: number | string;
  startDate?: string;
  endDate?: string;
  
}

const JvFilterDrawer: React.FC<FilterSidebarProps> = ({
                                                        isOpen,
                                                        onClose,
                                                        onApplyFilters,
                                                        createdById,
                                                        initialFilters,
                                                        systemUsersData
                                                      }) => {
  // ======= STATE =======
  const [reportingData, setReportingData] = useState<Option[]>([]);
  const [selectedUser, setSelectedUser] = useState<string>("");
  const [ledgerAccountId, setLedgerAccountId] = useState<string>("");
  const [srNo, setSrNo] = useState<string>("");
  const [narration, setNarration] = useState<string>("");
  const [ledgers, setLedgers] = useState<Option[]>([]);
  const [dateRange, setDateRange] = useState<{ startDate?: string; endDate?: string }>({});
  const [startAmount, setStartAmount] = useState<string>("");
  const [endAmount, setEndAmount] = useState<string>("");

  useEffect(() => {
    if (isOpen && initialFilters) {
      setSelectedUser(initialFilters.createdByName ? initialFilters.createdByName : "");
      setLedgerAccountId(initialFilters.ledgerAccountId || "");
      setSrNo(initialFilters.srNo || "");
      setNarration(initialFilters.narration || "");
      setStartAmount(initialFilters.startAmount?.toString() || "");
      setEndAmount(initialFilters.endAmount?.toString() || "");
      console.log("sdfjlsjflskfjdklsk",initialFilters.startDate, initialFilters.endDate);
      setDateRange({
        startDate: moment(initialFilters.startDate).format('MM/DD/YYYY') || "",
        endDate: moment(initialFilters.endDate).format('MM/DD/YYYY') || "",
      });
    }
  }, [isOpen, initialFilters]);


  useEffect(()=>{
    const users = systemUsersData.map((item: any) => ({
      label: item.name,
      value: item.userId,
    }));
    setReportingData(users);
  },[systemUsersData])

  // ======= EFFECTS =======
  useEffect(() => {
    // fetchReportingUsers();
    fetchLedgers();
  }, []);

  useEffect(() => {
    if (reportingData.length && createdById) {
      setSelectedUser(createdById);
    }
  }, [reportingData, createdById]);
  // ======= API CALLS =======


  const fetchLedgers = async () => {
    try {
      const response = await axiosInstance.get(
          `${endpoints.ledgerddl.getledgerddl}?includeInactive=false`
      );
      const ledgerData = response?.data?.rdata ?? [];

      const mappedLedgers = Array.isArray(ledgerData)
          ? ledgerData.map((item: any) => ({
            value: item.ledgerAccountId,
            label:`${item.accountName}  <span style="color:#999; font-size:12px;">(${item.ledgerHeadName})</span>`,
          }))
          : [];

      setLedgers(mappedLedgers);
    } catch (error) {
      console.error("Error fetching ledgers:", error);
    }
  };

  // ======= HANDLERS =======

  // Numeric input restriction (prevent e/E/+/-)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (["e", "E", "+", "-"].includes(e.key)) e.preventDefault();
  };

  // Generic field handlers
  const handleSelectChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (value: string) => {
    setter(value);
  };

  const handleInputChange =
      (setter: React.Dispatch<React.SetStateAction<string>>) =>
          (valueOrEvent: string | React.ChangeEvent<HTMLInputElement>) => {
            const value =
                typeof valueOrEvent === "string" ? valueOrEvent : valueOrEvent.target.value;
            setter(value);
          };

  const handleDateRangeChange = (value: { startDate?: string; endDate?: string }) => {
    setDateRange(value);
  };
// ======= HELPERS =======
  const formatDateToYMD = (dateStr?: string): string | undefined => {
    if (!dateStr) return undefined;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return undefined;
    return date.toISOString().split("T")[0]; // → YYYY-MM-DD
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const selectedUserObj = reportingData.find((u) => u.value === selectedUser);
    const createdByName = selectedUserObj?.label ?? "";

    const filters: JvFilterPayload = {
      createdByName,
      ledgerAccountId,
      srNo,
      narration,
      startAmount,
      endAmount,
      startDate: formatDateToYMD(dateRange.startDate),
      endDate: formatDateToYMD(dateRange.endDate),
    };

    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    setSelectedUser("");
    setLedgerAccountId("");
    setSrNo("");
    setNarration("");
    setDateRange({});
    setStartAmount("");
    setEndAmount("");

    onApplyFilters({
      createdByName: "",
      ledgerAccountId: "",
      srNo: "",
      narration: "",
      startAmount: "",
      endAmount: "",
      startDate: "",
      endDate: "",
    });

    onClose();
  };

  // ======= RENDER =======
  return (
      <Overlay isActive={isOpen} dismisable={onClose}>
        <div
            className={`sidebar ${isOpen ? "open" : ""}`}
            onClick={(e) => e.stopPropagation()}
        >
          {/* HEADER */}
          <div className="filter-header">
            <h3 className="filter-title">{STRINGS.FILTERS}</h3>
            <button className="close-button" onClick={onClose}>
              <img src={CloseCircle} alt="Close" />
            </button>
          </div>

          <span className="filter-divider" />

          {/* FORM */}
          <form onSubmit={handleSubmit} className="form-wrapper">
            <div className="form-input-wrapper">
              <Input
                  type="text"
                  label="SR No"
                  value={srNo}
                  onChange={handleInputChange(setSrNo)}
                  placeholder="Enter SR No"
              />
              <DateRangePicker
                  value={dateRange}
                  onChange={handleDateRangeChange}
                  label="Date Range"
              />
              <SearchableSelectInput
                  label="Reporting To"
                  value={selectedUser}
                  onChange={handleSelectChange(setSelectedUser)}
                  options={reportingData}
                  placeholder="Select System User"
              />


              <SearchableSelectInput
                  options={ledgers}
                  value={ledgerAccountId}
                  onChange={handleSelectChange(setLedgerAccountId)}
                  placeholder="Select Ledger"
                  label="Ledger"
              />

              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <Input
                    type="number"
                    value={startAmount}
                    onChange={handleInputChange(setStartAmount)}
                    placeholder="0.00"
                    onKeyDown={handleKeyDown}
                    onWheel={(e) => e.currentTarget.blur()}
                    min="0"
                    label="Start Amount"
                />
                <Input
                    type="number"
                    value={endAmount}
                    onChange={handleInputChange(setEndAmount)}
                    placeholder="0.00"
                    onKeyDown={handleKeyDown}
                    onWheel={(e) => e.currentTarget.blur()}
                    min="0"
                    label="End Amount"
                />
              </div>

              <Input
                  type="text"
                  label="Narration / Description"
                  value={narration}
                  onChange={handleInputChange(setNarration)}
                  placeholder="Enter Narration or Description"
              />
            </div>

            {/* ACTIONS */}
            <div className="sidebar-actions">
              <Button variant="tertiary" onClick={handleReset}>
                Reset
              </Button>
              <Button variant="primary" type="submit">
                {STRINGS.APPLY_FILTER}
              </Button>
            </div>
          </form>
        </div>
      </Overlay>
  );
};

export default JvFilterDrawer;
