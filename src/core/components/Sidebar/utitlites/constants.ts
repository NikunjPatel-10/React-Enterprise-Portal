export const urlMapping: Record<string, string> = {
  // ================================
  // 📌 MAIN MENUS - Company & System
  // ================================

  // 🔹 Organization Setup
  1: "/dashboard-branch",
  2: "/department-setup",
  3: "/branch-designer-form",
  4: "/dashboard-system-users",
  5: "/roles-setup",
  6: "/dashboard-employee",
  7: "/employee-designer-form",
  8: "/dashboard-customer",
  9: "/customer-designer-form",
  10: "/dashboard-vendor",
  11: "/vendor-designer-form",
  12: "/dashboard-product",
  13: "/stock-category-setup",
  14: "/gst-group-setup",
  15: "/hsn-sac-setup",
  16: "/unit-setup",
  17: "/formula-setup",
  18: "/fields-setup",
  19: "/dashboard-ledger",
  20: "/ledger-head-setup",
  21: "/tds-setup",
  22: "/cost-center-setup",
  23 : "/dashboard-invoice",
  24: "",
  25: "",
  26: "",
  27: "",
  28: "",
  29: "",
  30: "",
  31: "/dashboard-jv",
  32: "/notes-documents",
  33: "/notes-documents",
  34: "",
  35: "",
  36: "",
  37: "/book-settings",
  38: "/tcs-setup",
  39: "/activity",
  41: "/category-setup",
  42: "/opening-balance-setup",
};


export const iconMapping: Record<string, string> = {

};

// Define local array of all possible first-level menu options with their default submenus
export const defaultMenuOptions: { menuId: any; subMenuId: any[] }[] = [
  // ================================
  // 📝 Company Setup
  // ================================
  { menuId: 1, subMenuId: [1, 2, 3] },

  // ================================
  // 👥 System Users
  // ================================
  { menuId: 2, subMenuId: [4, 5] },

  // ================================
  // 👤 HRM
  // ================================
  { menuId: 3, subMenuId: [6, 7] },

  // ================================
  // 🏢 Customer Setup
  // ================================
  { menuId: 4, subMenuId: [8, 9] },

  // ================================
  // 🏭 Vendor Setup
  // ================================
  { menuId: 5, subMenuId: [10, 11] },

  // ================================
  // 📦 Product Setup
  // ================================
  { menuId: 6, subMenuId: [12, 13, 14, 15, 16, 17, 18,41] },

  // ================================
  // 📒 General Accounts
  // ================================
  { menuId: 7, subMenuId: [19, 20, 21, 22,38] },

  // ================================
  // 💰 Sales
  // ================================
  { menuId: 8, subMenuId: [23, 24, 25] },

  // ================================
  // 🛒 Purchase
  // ================================
  { menuId: 9, subMenuId: [26, 27, 28] },

  // ================================
  // 💵 Finance
  // ================================
  { menuId: 10, subMenuId: [29, 30, 31,42] },

  // ================================
  // 🌐 Universal Catch
  // ================================
  { menuId: 11, subMenuId: [32, 33, 34, 35, 36,39] },

  // ================================
  // ⚙️ Settings
  // ================================
  { menuId: 12, subMenuId: [37] },
];