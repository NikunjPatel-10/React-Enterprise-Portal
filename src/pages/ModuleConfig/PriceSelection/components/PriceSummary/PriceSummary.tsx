import React, { useState, useMemo, useEffect } from "react";
import "./PriceSummary.css";
import Tabs from "../../../../../shared/components/Tab/Tabs";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowRightColored,
  Minus,
  Plus,
} from "../../../../../shared/utilities/assets/shared.assets";
import {
  DefaultModuleResponseModel,
  Module,
} from "../../../../../core/utilities/model/default_module_model.tsx";
import axiosInstance, { endpoints } from "../../../../../utils/axios.ts";
import {
  BillingDetail,
  BillingEstimationResponse,
} from "../../../../../core/utilities/model/GetBillingEstimationModel.ts";
import { ModuleSummaryPopup } from "../../../../../shared/components/Popups/Popups.ts";
import Input from "../../../../../shared/components/Inputs/Input/Input.tsx";

// Debounce hook
function useDebounce(value: any, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}


interface PricingSummaryProps {
  setDataApi: (data: Record<string, unknown>) => void;
  selectedCycle: "monthly" | "quarterly" | "yearly";
  setSelectedCycle: (cycle: "monthly" | "quarterly" | "yearly") => void;
  setBillingData: any;
  setCurrentStep: any;
}

const PricingSummary = ({
                          setDataApi,
                          selectedCycle,
                          setSelectedCycle,
                          setBillingData,
                          setCurrentStep,
                          setSelectedModulesForState,
                        }: PricingSummaryProps) => {
  const [allBillingDetails, setAllBillingDetails] = useState<BillingDetail[]>(
      []
  );
  const [billingDetails, setBillingDetails] = useState<BillingDetail | null>(
      null
  );
  const [totalModules, setTotalModules] = useState(0);
  const [users, setUsers] = useState(10);
  const [branches, setBranches] = useState(1);
  const [showPopup, setShowPopup] = useState(false);
  const [defaultmoduleRows, setDefaultModuleRows] = useState<Module[]>([]);
  const [moduleRows, setModuleRows] = useState<Module[]>([]);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [responseData, setResponseData] = useState<any>(null);
  const [showBranches, setShowBranches] = useState(false);

  // typed values (for inputs only)
  const [typedUsers, setTypedUsers] = useState(10);
  const [typedBranches, setTypedBranches] = useState(1);

  // debounce only typed values
  const debouncedUsers = useDebounce(typedUsers, 1000);
  const debouncedBranches = useDebounce(typedBranches, 1000);

  // update when user types
  useEffect(() => {
    if (debouncedUsers !== users) {
      setUsers(debouncedUsers);
    }
  }, [debouncedUsers]);

  useEffect(() => {
    if (debouncedBranches !== branches) {
      setBranches(debouncedBranches);
    }
  }, [debouncedBranches]);



  const capitalize = (str: string) =>
      str.charAt(0).toUpperCase() + str.slice(1);
  useEffect(() => {
    setDataApi({
      timePeriod: capitalize(selectedCycle),
      totalUser: users,
      totalBranch: branches,
    });
    getBillingEstimationApi().then((r) => console.log("r", r));
    getEnterPriceModule(selectedCycle).then((r) => console.log("r", r));
  }, [users, branches, selectedCycle]);

  // Update billingDetails when selectedCycle changes or when allBillingDetails updates
  useEffect(() => {
    if (allBillingDetails.length > 0) {
      const selected = allBillingDetails.find(
          (detail) => detail.subscriptionType.toLowerCase() === selectedCycle
      );
      setBillingDetails(selected ?? null);

      // If no selected billing detail or initial load, set to first one
      if (!selected && allBillingDetails.length > 0) {
        setSelectedCycle(
            allBillingDetails[0].subscriptionType.toLowerCase() as
                | "monthly"
                | "quarterly"
                | "yearly"
        );
      }
    }
  }, [selectedCycle, allBillingDetails, setSelectedCycle]);

  const getEnterPriceModule = async (billingCycle: string): Promise<void> => {
    try {
      const response = await axiosInstance.post(
          endpoints.moduleData.getEnterPriceModules,
          {
            timePeriod: capitalize(billingCycle),
          }
      );
      const res: DefaultModuleResponseModel = response.data;

      if (res.rcode === 200) {
        const moduleList = res.rdata;

        const transformedModules = moduleList.map((module) => ({
          ...module,
          id: module.moduleId,
          name: module.moduleName,
          description: module.moduleDescription,
          default: module.isDefault,
          subModules: module.subModules.map((sub) => ({
            ...sub,
            id: sub.subModuleId,
            name: sub.subModuleName,
            description: sub.subModuleDescription,
            selected: module.isDefault,
          })),
        }));

        const defaultModules = transformedModules.filter(
            (module) => module.default
        );
        const nonDefaultModules = transformedModules.filter(
            (module) => !module.default
        );

        setDefaultModuleRows(defaultModules);
        setModuleRows(nonDefaultModules);
        setSelectedModulesForState(nonDefaultModules);
      }
      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching default modules:", error);
    }
  };

  const getBillingEstimationApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.post(
          endpoints.moduleData.billingEstimation,
          {
            totalUsers: users,
            totalBranches: branches,
          }
      );
      const res: BillingEstimationResponse = response.data;
      if (res.rcode === 200) {
        setTotalModules(res.rdata.totalModules);
        setAllBillingDetails(res.rdata.billingDetails);
        setBillingData(res.rdata.billingDetails);

        // If no cycle is selected yet, select the first one
        if (
            selectedCycle === "monthly" &&
            res.rdata.billingDetails.length > 0 &&
            !res.rdata.billingDetails.some(
                (detail) => detail.subscriptionType.toLowerCase() === "monthly"
            )
        ) {
          setSelectedCycle(
              res.rdata.billingDetails[0].subscriptionType.toLowerCase() as
                  | "monthly"
                  | "quarterly"
                  | "yearly"
          );
        } else {
          // Otherwise, find the current selected billing details
          const selected = res.rdata.billingDetails.find(
              (detail) => detail.subscriptionType.toLowerCase() === selectedCycle
          );
          setBillingDetails(selected ?? null);
        }
      }
      if (res.rcode !== 200) {
        setResponseData(res);
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching billing estimation:", error);
    }
  };

  const priceSummary = useMemo(() => {
    // Default summary items to display when billingDetails is null
    const defaultSummaryItems = [
      {
        label: "Number Of Modules",
        value: totalModules || 0, // Use totalModules or 0 as fallback
        link: true,
        isTotal: false,
      },
      {
        label: "Subscription Type",
        value: capitalize(selectedCycle) || "Monthly", // Use selectedCycle or default to "Monthly"
        isTotal: false,
      },
      {
        label: "Sub-Total (incl. GST)",
        value: "₹0", // Default to ₹0
        isTotal: false,
      },
      {
        label: "Other Charges",
        value: "₹0", // Default to ₹0
        isTotal: false,
      },
      {
        label: "GST",
        value: "0%", // Default to 0%
        isTotal: false,
      },
      {
        label: "Total",
        value: "₹0", // Default to ₹0
        isTotal: true,
      },
    ];

    // If no billingDetails, return default summary items
    if (!billingDetails) return defaultSummaryItems;

    const formatCurrency = (amount: number) =>
        `₹${amount.toLocaleString("en-IN")}`;

    // Create an array to hold all the price summary items when billingDetails is available
    const summaryItems = [
      {
        label: "Number Of Modules",
        value: totalModules,
        link: true,
        isTotal: false,
      },
      {
        label: "Subscription Type",
        value: billingDetails.subscriptionType,
        isTotal: false,
      },
      {
        label: "Sub-Total (incl. GST)",
        value: formatCurrency(billingDetails.totalSubCost),
        isTotal: false,
      },
      {
        label: "Other Charges",
        value: formatCurrency(billingDetails.otherCharges),
        isTotal: false,
      },
    ];

    // Add per additional branch charge if applicable
    if (branches > 1 && billingDetails.perAdditionalBranch > 0) {
      summaryItems.push({
        label: `Additional Branch Charge (${branches - 1} branches)`,
        value: formatCurrency(billingDetails.totalAdditionalBranchCharge),
        isTotal: false,
      });
    }

    // Add GST and total at the end
    summaryItems.push({
      label: "GST",
      value: `${billingDetails.gst}%`,
      isTotal: false,
    });
    summaryItems.push({
      label: "Total",
      value: formatCurrency(billingDetails.totalPrice),
      isTotal: true,
    });

    return summaryItems;
  }, [billingDetails, totalModules, branches, selectedCycle]);

  const handleTabChange = (label: string) => {
    setSelectedCycle(label.toLowerCase() as "monthly" | "quarterly" | "yearly");
    getEnterPriceModule(label.toLowerCase());
  };

  // Generate tab configuration from billing details
  const tabsConfig = useMemo(() => {
    const order = ["Monthly", "Quarterly", "Yearly"];

    return allBillingDetails
        .slice()
        .sort(
            (a, b) =>
                order.indexOf(a.subscriptionType) - order.indexOf(b.subscriptionType)
        )
        .map((detail) => ({
          label: detail.subscriptionType,
        }));
  }, [allBillingDetails]);

  return (
      <div className="pricing-summary">
        <div className="summary-header">
          <h3>Unlock Modules & Features</h3>
          <a
              href="#"
              className="compare-price"
              onClick={(e) => {
                e.preventDefault();
                const scrollPosition = document.body.scrollHeight / 2.5; // 50% of page
                window.scrollTo({
                  top: scrollPosition,
                  behavior: "smooth", // smooth scrolling
                });
              }}
          >
            Compare Price
          </a>
        </div>

        {tabsConfig.length > 0 && (
            <Tabs
                tabs={tabsConfig}
                paramKey="billingCycle"
                onTabChange={handleTabChange}
                selectedLabel={
                    selectedCycle.charAt(0).toUpperCase() + selectedCycle.slice(1)
                }
            />
        )}

        <div className="count-box">
          <div className="pricing-count-row">
            <span>Number Of Users</span>
            <div className="counter">
              <button
                  onClick={() => {
                    setUsers((u) => {
                      const newVal = Math.max(1, u - 1);
                      setTypedUsers(newVal);
                      return newVal;
                    });
                  }}
              >
                <img src={Minus} alt="-" />
              </button>
              <Input
                  type="number"
                  min={1}
                  value={typedUsers}
                  onChange={(e) => {
                    const n = Math.max(1, Number(e.target.value));
                    setTypedUsers(n);
                  }}
              />
              <button
                  onClick={() => {
                    setUsers((u) => {
                      const newVal = u + 1;
                      setTypedUsers(newVal);
                      return newVal;
                    });
                  }}
              >
                <img src={Plus} alt="+" />
              </button>
            </div>
          </div>

          <div className="pricing-count-row per-user ">
            <span>Price Per User</span>
            <div className="counter">
              <p>
                { billingDetails
                    ? `₹${billingDetails.costPerUser.toLocaleString("en-IN")}`
                    : "₹0"}
              </p>

            </div>
          </div>

          <div className="pricing-count-row">
            <span>Number Of Branches</span>
            <div className="counter">
              <button
                  onClick={() => {
                    setBranches((b) => {
                      const newVal = Math.max(1, b - 1);
                      setTypedBranches(newVal);
                      return newVal;
                    });
                  }}
              >
                <img src={Minus} alt="-" />
              </button>
              <Input
                  type="number"
                  min={1}
                  value={typedBranches}
                  onChange={(e) => {
                    const n = Math.max(1, Number(e.target.value));
                    setTypedBranches(n);
                  }}
              />
              <button
                  onClick={() => {
                    setBranches((b) => {
                      const newVal = b + 1;
                      setTypedBranches(newVal);
                      return newVal;
                    });
                  }}
              >
                <img src={Plus} alt="+" />
              </button>
            </div>
          </div>


          <div className="additional-branch-accordion">
            <div
                className="additional-branch-accordion-header"
                onClick={() => setShowBranches(!showBranches)}
            >
              <span>Additional Branches Selected</span>
              <span className="additional-branch-accordion-icon">{showBranches ? <img src={ArrowDown} /> : <img src={ArrowRightColored} />}</span>
            </div>
            {showBranches && branches > 0 && (
                <div className={`additional-branch-accordion-content ${showBranches && branches > 0 ? "expanded" : ""}`}>
                  {Array.from({ length: branches }, (_, index) => (
                      <div key={index} className="branch-item">
                        <span>Branch #{index + 1}</span>
                        <span>
            ₹
                          {billingDetails
                              ? (index === 0 ? 0 : billingDetails.perAdditionalBranch).toLocaleString(
                                  "en-IN"
                              )
                              : "0"}
          </span>
                      </div>
                  ))}
                </div>
            )}
          </div>


        </div>


        <div className="summary-details">
          {priceSummary.map((item, index) => (
              <div key={index} className={item.isTotal ? "total" : ""}>
                <span className="bill-label">{item.label}</span>
                <p className="bill-value">
                  {item.value}
                  {item.link && (
                      <a
                          className="view-link"
                          href="#"
                          onClick={(e) => {
                            e.preventDefault();
                            setShowPopup(true);
                          }}
                      >
                        {" "}
                        View
                      </a>
                  )}
                </p>
              </div>
          ))}
        </div>


        <ModuleSummaryPopup
            isActive={showPopup}
            defaultModules={defaultmoduleRows}
            industryModules={moduleRows}
            selectedCycle={selectedCycle}
            onClose={() => setShowPopup(false)}
            setCurrentStep={setCurrentStep}
        />


      </div>
  );
};

export default PricingSummary;
