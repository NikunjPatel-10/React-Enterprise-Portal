import { useMemo } from "react";

export const useTabs = (activeTab: string) => {
  const tabs = useMemo(
    () => [
      { label: "Tax Information", active: activeTab === "Tax Information" },
      { label: "Unit Information", active: activeTab === "Unit Information" },
      { label: "Cost Information", active: activeTab === "Cost Information" },
      {
        label: "Other Configurations",
        active: activeTab === "Other Configurations",
      },
      { label: "Image Setup", active: activeTab === "Image Setup" },
      {
        label: "Inventory Configuration",
        active: activeTab === "Inventory Configuration",
      },
      {
        label: "Trading Configuration",
        active: activeTab === "Trading Configuration",
      },
      { label: "Price Setup", active: activeTab === "Price Setup" },
    ],
    [activeTab]
  );
  return { tabs};
};  
