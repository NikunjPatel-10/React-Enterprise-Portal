import { ModuleData } from "../../../pages/ModuleConfig/ModuleSelection/components/ModuleSelector/ModuleSelector";

export const industryModules: {
    title: string;
    list: ModuleData[];
  }[] = 
  [
    {
      title: 'Recommended Modules for your industry',
      list: [
        {
          id: 'manufacturing',
          name: 'Manufacturing',
          description: 'Streamline production processes and material management',
          price: 5000,
          subModules: [
            { 
              id: 'bom', 
              name: 'Manage BOM', 
              description: 'Create and maintain bill of materials efficiently',
              price: 2500, 
              selected: false 
            },
            { 
              id: 'process', 
              name: 'Manufacturing process', 
              description: 'Track and optimize production workflow stages',
              price: 2500, 
              selected: false 
            },
          ],
        },
        {
          id: 'quality',
          name: 'Quality Control',
          description: 'Ensure product standards and minimize defects',
          price: 5000,
          subModules: [
            { 
              id: 'qc-purchase', 
              name: 'Manage QC of purchase', 
              description: 'Inspect incoming materials for quality compliance',
              price: 2500, 
              selected: false 
            },
            { 
              id: 'returns', 
              name: 'Returns', 
              description: 'Process defective product returns and replacements',
              price: 2500, 
              selected: false 
            },
          ],
        },
      ],
    },
    {
      title: 'Optional Modules',
      list: [
        {
          id: 'transfer',
          name: 'Transfer',
          description: 'Manage inventory movements between locations',
          price: 5000,
          subModules: [
            { 
              id: 'transfer-stock', 
              name: 'Stock Movement', 
              description: 'Track and authorize inter-warehouse transfers',
              price: 5000, 
              selected: false 
            },
          ],
        },
        {
          id: 'budget',
          name: 'Budget & Asset',
          description: 'Plan finances and manage company assets',
          price: 5000,
          subModules: [
            { 
              id: 'budgeting', 
              name: 'Budget Planning', 
              description: 'Create and monitor departmental budgets',
              price: 3000, 
              selected: false 
            },
            { 
              id: 'assets', 
              name: 'Asset Management', 
              description: 'Track company equipment and depreciation',
              price: 2000, 
              selected: false 
            },
          ],
        },
      ],
    },
    {
      title: 'HR & Payroll Modules',
      list: [
        {
          id: 'hr',
          name: 'HR Management',
          description: 'Centralize employee data and HR operations',
          price: 4000,
          subModules: [
            { 
              id: 'employee-records', 
              name: 'Employee Records', 
              description: 'Maintain comprehensive staff information database',
              price: 2000, 
              selected: false 
            },
            { 
              id: 'leave-tracking', 
              name: 'Leave Tracking', 
              description: 'Manage employee leave requests and balances',
              price: 2000, 
              selected: false 
            },
          ],
        },
        {
          id: 'payroll',
          name: 'Payroll Processing',
          description: 'Automate salary calculations and disbursements',
          price: 4500,
          subModules: [
            { 
              id: 'salary-setup', 
              name: 'Salary Setup', 
              description: 'Configure compensation structures and benefits',
              price: 2500, 
              selected: false 
            },
            { 
              id: 'payslip', 
              name: 'Payslip Generator', 
              description: 'Generate and distribute digital payslips',
              price: 2000, 
              selected: false 
            },
          ],
        },
      ],
    },
    {
      title: 'Sales & Customer Engagement',
      list: [
        {
          id: 'sales',
          name: 'Sales Management',
          description: 'Track opportunities and manage sales pipeline',
          price: 5000,
          subModules: [
            { 
              id: 'quotations', 
              name: 'Quotations', 
              description: 'Create and send professional price quotes',
              price: 2000, 
              selected: false 
            },
            { 
              id: 'orders', 
              name: 'Order Processing', 
              description: 'Manage customer orders from receipt to fulfillment',
              price: 3000, 
              selected: false 
            },
          ],
        },
        {
          id: 'crm',
          name: 'CRM',
          description: 'Build and maintain customer relationships',
          price: 4000,
          subModules: [
            { 
              id: 'leads', 
              name: 'Lead Management', 
              description: 'Track and nurture potential customers',
              price: 2000, 
              selected: false 
            },
            { 
              id: 'followup', 
              name: 'Follow-ups', 
              description: 'Schedule and track customer interactions',
              price: 2000, 
              selected: false 
            },
          ],
        },
      ],
    },
  ];
  


  export const defaultModules = [
    {
      title: 'Company Setup',
      list: [
        {
          id: 'company-setup',
          name: 'Company Setup',
          description: 'Initial company-level configurations and user roles',
          price: 5000,
          subModules: [
            { id: 'branch', name: 'Manage Branch', description: 'Add and organize company branch locations', price: 1000, selected: true },
            { id: 'departments', name: 'Departments', description: 'Create and manage organizational departments', price: 1000, selected: true },
            { id: 'users', name: 'Users & Warehouses', description: 'Manage system users and storage locations', price: 1000, selected: true },
            { id: 'users-2', name: 'Users & Warehouses', description: 'Configure warehouse access permissions', price: 1000, selected: true },
          ],
        },
      ],
    },
    {
      title: 'Entry Setup',
      list: [
        {
          id: 'entry-setup',
          name: 'Entry Setup',
          description: 'AppLayout data for transactions and entries',
          price: 5000,
          subModules: [
            { id: 'customers', name: 'Manage Customer/Vendors', description: 'Maintain customer and supplier databases', price: 1000, selected: true },
            { id: 'products', name: 'Products', description: 'Catalog all products and inventory items', price: 1000, selected: true },
            { id: 'employees', name: 'Employees & General Accounts', description: 'Manage staff records and GL accounts', price: 1000, selected: true },
          ],
        },
      ],
    },
    {
      title: 'Purchase',
      list: [
        {
          id: 'purchase',
          name: 'Purchase',
          description: 'Handle buying and quality processes',
          price: 5000,
          subModules: [
            { id: 'orders', name: 'Manage Orders', description: 'Create and track purchase orders', price: 1000, selected: true },
            { id: 'invoice', name: 'Invoice', description: 'Process and record supplier invoices', price: 1000, selected: true },
            { id: 'returns', name: 'Returns & QC', description: 'Handle product returns and quality checks', price: 1000, selected: true },
            { id: 'users', name: 'Users & Warehouses', description: 'Set purchase department permissions', price: 1000, selected: true },
          ],
        },
      ],
    },
    {
      title: 'Sales',
      list: [
        {
          id: 'sales',
          name: 'Sales',
          description: 'Manage branch sales, users and workflows',
          price: 5000,
          subModules: [
            { id: 'branch', name: 'Manage Branch', description: 'Configure sales branch operations', price: 1000, selected: true },
            { id: 'departments', name: 'Departments', description: 'Organize sales teams and structure', price: 1000, selected: true },
            { id: 'users', name: 'Users & Warehouses', description: 'Manage sales staff access rights', price: 1000, selected: true },
            { id: 'users-2', name: 'Users & Warehouses', description: 'Set warehouse sales permissions', price: 1000, selected: true },
          ],
        },
      ],
    },
    {
      title: 'Finance',
      list: [
        {
          id: 'finance',
          name: 'Finance',
          description: 'Banking and cash transactions',
          price: 5000,
          subModules: [
            { id: 'bank', name: 'Manage Bank', description: 'Configure bank accounts and details', price: 1000, selected: true },
            { id: 'cash', name: 'Cash', description: 'Record and track cash transactions', price: 1000, selected: true },
            { id: 'vouchers', name: 'Vouchers', description: 'Create and manage accounting vouchers', price: 1000, selected: true },
          ],
        },
      ],
    },
    {
      title: 'Reports',
      list: [
        {
          id: 'reports',
          name: 'Reports',
          description: 'Accounting, ledger and warehouse reports',
          price: 5000,
          subModules: [
            { id: 'ledgers', name: 'Manage Ledgers', description: 'Generate detailed ledger statements', price: 1000, selected: true },
            { id: 'registers', name: 'Registers', description: 'Access transaction registers and logs', price: 1000, selected: true },
            { id: 'financial', name: 'Financial Reports', description: 'View balance sheets and statements', price: 1000, selected: true },
            { id: 'users', name: 'Users & Warehouses', description: 'Generate user activity reports', price: 1000, selected: true },
          ],
        },
      ],
    },
  ];














export const selectedIndustryModules: {
    title: string;
    list: ModuleData[];
  }[] = [
    {
      title: 'Recommended Modules for your industry',
      list: [
        {
          id: 'manufacturing',
          name: 'Manufacturing',
          description: 'Streamline production processes and material management',
          price: 5000,
          subModules: [
            { 
              id: 'bom', 
              name: 'Manage BOM', 
              description: 'Create and maintain bill of materials efficiently',
              price: 2500, 
              selected: true 
            },
            { 
              id: 'process', 
              name: 'Manufacturing process', 
              description: 'Track and optimize production workflow stages',
              price: 2500, 
              selected: true 
            },
          ],
        },
        {
          id: 'quality',
          name: 'Quality Control',
          description: 'Ensure product standards and minimize defects',
          price: 5000,
          subModules: [
            { 
              id: 'qc-purchase', 
              name: 'Manage QC of purchase', 
              description: 'Inspect incoming materials for quality compliance',
              price: 2500, 
              selected: true 
            },
            { 
              id: 'returns', 
              name: 'Returns', 
              description: 'Process defective product returns and replacements',
              price: 2500, 
              selected: true 
            },
          ],
        },
      ],
    },
    {
      title: 'Optional Modules',
      list: [
        {
          id: 'transfer',
          name: 'Transfer',
          description: 'Manage inventory movements between locations',
          price: 5000,
          subModules: [
            { 
              id: 'transfer-stock', 
              name: 'Stock Movement', 
              description: 'Track and authorize inter-warehouse transfers',
              price: 5000, 
              selected: true 
            },
          ],
        },
        {
          id: 'budget',
          name: 'Budget & Asset',
          description: 'Plan finances and manage company assets',
          price: 5000,
          subModules: [
            { 
              id: 'budgeting', 
              name: 'Budget Planning', 
              description: 'Create and monitor departmental budgets',
              price: 3000, 
              selected: true 
            },
            { 
              id: 'assets', 
              name: 'Asset Management', 
              description: 'Track company equipment and depreciation',
              price: 2000, 
              selected: true 
            },
          ],
        },
      ],
    },
    {
      title: 'HR & Payroll Modules',
      list: [
        {
          id: 'hr',
          name: 'HR Management',
          description: 'Centralize employee data and HR operations',
          price: 4000,
          subModules: [
            { 
              id: 'employee-records', 
              name: 'Employee Records', 
              description: 'Maintain comprehensive staff information database',
              price: 2000, 
              selected: true 
            },
            { 
              id: 'leave-tracking', 
              name: 'Leave Tracking', 
              description: 'Manage employee leave requests and balances',
              price: 2000, 
              selected: true 
            },
          ],
        },
        {
          id: 'payroll',
          name: 'Payroll Processing',
          description: 'Automate salary calculations and disbursements',
          price: 4500,
          subModules: [
            { 
              id: 'salary-setup', 
              name: 'Salary Setup', 
              description: 'Configure compensation structures and benefits',
              price: 2500, 
              selected: true 
            },
            { 
              id: 'payslip', 
              name: 'Payslip Generator', 
              description: 'Generate and distribute digital payslips',
              price: 2000, 
              selected: true 
            },
          ],
        },
      ],
    },
    {
      title: 'Sales & Customer Engagement',
      list: [
        {
          id: 'sales',
          name: 'Sales Management',
          description: 'Track opportunities and manage sales pipeline',
          price: 5000,
          subModules: [
            { 
              id: 'quotations', 
              name: 'Quotations', 
              description: 'Create and send professional price quotes',
              price: 2000, 
              selected: true 
            },
            { 
              id: 'orders', 
              name: 'Order Processing', 
              description: 'Manage customer orders from receipt to fulfillment',
              price: 3000, 
              selected: true 
            },
          ],
        },
        {
          id: 'crm',
          name: 'CRM',
          description: 'Build and maintain customer relationships',
          price: 4000,
          subModules: [
            { 
              id: 'leads', 
              name: 'Lead Management', 
              description: 'Track and nurture potential customers',
              price: 2000, 
              selected: true 
            },
            { 
              id: 'followup', 
              name: 'Follow-ups', 
              description: 'Schedule and track customer interactions',
              price: 2000, 
              selected: true 
            },
          ],
        },
      ],
    },
  ];
  