import { Customer } from "../models/SelectCustomerPopup.model";
interface ProductSchema {
  categoryName: string;
  subCategoryName: string;
  productName: string;
  stockEffect: boolean;
  productId: string;
} 
export const customers: Customer[] = [
  {
    id: 'CUST001',
    legalName: 'ABC Distributors Pvt Ltd',
    nickName: 'ABC Dist.',
    gstRegistrationType: 'Regular',
    gstNumber: '27ABCDE1234F1Z5',
    parentGroup: 'Distributors Group A',
    contactNumber: '+91-9876543210',
    email: 'sales@abcdist.com',
    pendingInvoiceOrders: [
      {
        orderDate: '12 March 2025',
        orderNumber: '#SO1001',
        productCount: 100,
        itemCount: 2,
        totalCost: 48000,
        status: 'pending',
        gstPercentage: 8,
        gstAmount: 4000,
        products: [
          {
            productName: 'Pen',
            productId: 'PDCTID003',
            quantity: 75,
            categoryHierarchy: 'Moleskine',
            amount: 2500,
            tradingConfiguration: {
              gstPercentage: 8,
              gstAmount: 200,
              amount: 1200,
              quantity: 10,
              netRate: 120,
            }
          },
          {
            productName: 'Pen',
            productId: 'PDCTID004',
            quantity: 120,
            categoryHierarchy: 'Faber-Castell',
            amount: 150,
            tradingConfiguration: {
              gstPercentage: 8,
              gstAmount: 4,
              amount: 1200,
              quantity: 10,
              netRate: 120,
            }
          }
        ]
      },
      {
        orderDate: '14 March 2025',
        orderNumber: '#SO1002',
        productCount: 60,
        itemCount: 1,
        totalCost: 26000,
        status: 'confirmed',
        gstPercentage: 5,
        gstAmount: 1300,
        products: [
          {
            productName: 'Notebook',
            productId: 'PDCTID010',
            quantity: 60,
            categoryHierarchy: 'Classmate',
            amount: 24700,
            tradingConfiguration: {
              gstPercentage: 5,
              gstAmount: 1300,
              amount: 24700,
              quantity: 60,
              netRate: 411.67,
            }
          }
        ]
      }
    ]
  },
  {
    id: 'CUST002',
    legalName: 'Xpress Stationers Ltd',
    nickName: 'Xpress',
    gstRegistrationType: 'Composition',
    gstNumber: '29XPRS6789H1Z6',
    parentGroup: 'Retailers South',
    contactNumber: '+91-9123456789',
    email: 'contact@xpress.com',
    pendingInvoiceOrders: [
      {
        orderDate: '16 March 2025',
        orderNumber: '#SO2001',
        productCount: 90,
        itemCount: 2,
        totalCost: 32000,
        status: 'pending',
        gstPercentage: 12,
        gstAmount: 3840,
        products: [
          {
            productName: 'Marker',
            productId: 'PDCTID020',
            quantity: 50,
            categoryHierarchy: 'Luxor',
            amount: 15000,
            tradingConfiguration: {
              gstPercentage: 12,
              gstAmount: 1800,
              amount: 15000,
              quantity: 50,
              netRate: 300,
            }
          },
          {
            productName: 'Board Eraser',
            productId: 'PDCTID021',
            quantity: 40,
            categoryHierarchy: 'Natraj',
            amount: 11000,
            tradingConfiguration: {
              gstPercentage: 12,
              gstAmount: 2040,
              amount: 11000,
              quantity: 40,
              netRate: 275,
            }
          }
        ]
      },
      {
        orderDate: '18 March 2025',
        orderNumber: '#SO2002',
        productCount: 30,
        itemCount: 1,
        totalCost: 9000,
        status: 'confirmed',
        gstPercentage: 5,
        gstAmount: 429,
        products: [
          {
            productName: 'Glue Stick',
            productId: 'PDCTID040',
            quantity: 30,
            categoryHierarchy: 'Fevicol',
            amount: 8571,
            tradingConfiguration: {
              gstPercentage: 5,
              gstAmount: 429,
              amount: 8571,
              quantity: 30,
              netRate: 285.7,
            }
          }
        ]
      }
    ]
  },
  {
    id: 'CUST003',
    legalName: 'North Supplies Co.',
    nickName: 'NorthCo',
    gstRegistrationType: 'Regular',
    gstNumber: '07NSUPP1111Z9',
    parentGroup: 'Wholesale North',
    contactNumber: '+91-9999988888',
    email: 'info@northsupplies.in',
    pendingInvoiceOrders: [
      {
        orderDate: '20 March 2025',
        orderNumber: '#SO3001',
        productCount: 50,
        itemCount: 1,
        totalCost: 12500,
        status: 'pending',
        gstPercentage: 18,
        gstAmount: 2250,
        products: [
          {
            productName: 'Stapler',
            productId: 'PDCTID030',
            quantity: 50,
            categoryHierarchy: 'Kangaro',
            amount: 10250,
            tradingConfiguration: {
              gstPercentage: 18,
              gstAmount: 2250,
              amount: 10250,
              quantity: 50,
              netRate: 205,
            }
          }
        ]
      },
      {
        orderDate: '22 March 2025',
        orderNumber: '#SO3002',
        productCount: 60,
        itemCount: 2,
        totalCost: 20000,
        status: 'confirmed',
        gstPercentage: 5,
        gstAmount: 952,
        products: [
          {
            productName: 'Scissors',
            productId: 'PDCTID031',
            quantity: 30,
            categoryHierarchy: 'Scotch',
            amount: 9000,
            tradingConfiguration: {
              gstPercentage: 5,
              gstAmount: 428,
              amount: 9000,
              quantity: 30,
              netRate: 300,
            }
          },
          {
            productName: 'Ruler',
            productId: 'PDCTID032',
            quantity: 30,
            categoryHierarchy: 'Camel',
            amount: 10500,
            tradingConfiguration: {
              gstPercentage: 5,
              gstAmount: 524,
              amount: 10500,
              quantity: 30,
              netRate: 350,
            }
          }
        ]
      }
    ]
  },
  {
    id: 'CUST004',
    legalName: 'Bright School Supplies',
    nickName: 'BrightSS',
    gstRegistrationType: 'Unregistered',
    gstNumber: '',
    parentGroup: 'Educational Clients',
    contactNumber: '+91-7777766666',
    email: 'orders@brightss.org',
    pendingInvoiceOrders: [
      {
        orderDate: '24 March 2025',
        orderNumber: '#SO4001',
        productCount: 80,
        itemCount: 2,
        totalCost: 30000,
        status: 'pending',
        gstPercentage: 0,
        gstAmount: 0,
        products: [
          {
            productName: 'Crayons',
            productId: 'PDCTID050',
            quantity: 50,
            categoryHierarchy: 'Faber-Castell',
            amount: 15000,
            tradingConfiguration: {
              gstPercentage: 0,
              gstAmount: 0,
              amount: 15000,
              quantity: 50,
              netRate: 300,
            }
          },
          {
            productName: 'Sketch Pens',
            productId: 'PDCTID051',
            quantity: 30,
            categoryHierarchy: 'Camel',
            amount: 15000,
            tradingConfiguration: {
              gstPercentage: 0,
              gstAmount: 0,
              amount: 15000,
              quantity: 30,
              netRate: 500,
            }
          }
        ]
      },
      {
        orderDate: '26 March 2025',
        orderNumber: '#SO4002',
        productCount: 20,
        itemCount: 1,
        totalCost: 5000,
        status: 'confirmed',
        gstPercentage: 0,
        gstAmount: 0,
        products: [
          {
            productName: 'Water Bottle',
            productId: 'PDCTID052',
            quantity: 20,
            categoryHierarchy: 'Milton',
            amount: 5000,
            tradingConfiguration: {
              gstPercentage: 0,
              gstAmount: 0,
              amount: 5000,
              quantity: 20,
              netRate: 250,
            }
          }
        ]
      }
    ]
  },
  {
    id: 'CUST005',
    legalName: 'MegaOffice Pvt Ltd',
    nickName: 'MegaOffice',
    gstRegistrationType: 'Regular',
    gstNumber: '24MEGAO9999Q1Z0',
    parentGroup: 'Corporate Clients',
    contactNumber: '+91-8888855555',
    email: 'support@megaoffice.com',
    pendingInvoiceOrders: [
      {
        orderDate: '28 March 2025',
        orderNumber: '#SO5001',
        productCount: 100,
        itemCount: 3,
        totalCost: 60000,
        status: 'pending',
        gstPercentage: 18,
        gstAmount: 9152,
        products: [
          {
            productName: 'Printer Paper',
            productId: 'PDCTID060',
            quantity: 50,
            categoryHierarchy: 'JK Paper',
            amount: 20000,
            tradingConfiguration: {
              gstPercentage: 18,
              gstAmount: 3051,
              amount: 20000,
              quantity: 50,
              netRate: 400,
            }
          },
          {
            productName: 'Envelopes',
            productId: 'PDCTID061',
            quantity: 30,
            categoryHierarchy: 'Desmat',
            amount: 15000,
            tradingConfiguration: {
              gstPercentage: 18,
              gstAmount: 2280,
              amount: 15000,
              quantity: 30,
              netRate: 500,
            }
          },
          {
            productName: 'File Folders',
            productId: 'PDCTID062',
            quantity: 20,
            categoryHierarchy: 'Solo',
            amount: 25000,
            tradingConfiguration: {
              gstPercentage: 18,
              gstAmount: 3821,
              amount: 25000,
              quantity: 20,
              netRate: 1250,
            }
          }
        ]
      },
      {
        orderDate: '30 March 2025',
        orderNumber: '#SO5002',
        productCount: 50,
        itemCount: 1,
        totalCost: 15000,
        status: 'confirmed',
        gstPercentage: 5,
        gstAmount: 714,
        products: [
          {
            productName: 'Tape Dispenser',
            productId: 'PDCTID063',
            quantity: 50,
            categoryHierarchy: 'Scotch',
            amount: 14286,
            tradingConfiguration: {
              gstPercentage: 5,
              gstAmount: 714,
              amount: 14286,
              quantity: 50,
              netRate: 285.72,
            }
          }
        ]
      }
    ]
  }
];

export const   pendingInvoiceOrders = [
      {
        orderDate: '12 March 2025',
        orderNumber: '#SO1001',
        productCount: 100,
        itemCount: 2,
        totalCost: 48000,
        status: 'pending',
        gstPercentage: 8,
        gstAmount: 4000,
        products: [
          {
            productName: 'Pen',
            productId: 'PDCTID003',
            quantity: 75,
            categoryHierarchy: 'Moleskine',
            amount: 2500,
            tradingConfiguration: {
              gstPercentage: 8,
              gstAmount: 200,
              amount: 1200,
              quantity: 10,
              netRate: 120,
            }
          },
          {
            productName: 'Pen',
            productId: 'PDCTID004',
            quantity: 120,
            categoryHierarchy: 'Faber-Castell',
            amount: 150,
            tradingConfiguration: {
              gstPercentage: 8,
              gstAmount: 4,
              amount: 1200,
              quantity: 10,
              netRate: 120,
            }
          }
        ]
      },
      {
        orderDate: '14 March 2025',
        orderNumber: '#SO1002',
        productCount: 60,
        itemCount: 1,
        totalCost: 26000,
        status: 'confirmed',
        gstPercentage: 5,
        gstAmount: 1300,
        products: [
          {
            productName: 'Notebook',
            productId: 'PDCTID010',
            quantity: 60,
            categoryHierarchy: 'Classmate',
            amount: 24700,
            tradingConfiguration: {
              gstPercentage: 5,
              gstAmount: 1300,
              amount: 24700,
              quantity: 60,
              netRate: 411.67,
            }
          }
        ]
      }
    ]


export const unitListData = [
  {
    unitId: "f690f00b-d87b-4018-98a4-7600e745bf6a",
    unitName: "test unit",
    isActive: true,
    description: "edfv",
    createdAt: "2025-10-24T10:04:21.534601Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T10:04:21.534619Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "4d5bc7dd-69c2-44d5-89f1-e6bd5de2f5a3",
    unitName: "unit new",
    isActive: true,
    description: "unit 2",
    createdAt: "2025-10-24T09:56:03.300112Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T09:56:03.300125Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "c0e8ab85-c138-462b-8eff-1b432b75e8b3",
    unitName: "Unit 1",
    isActive: true,
    description: "test",
    createdAt: "2025-10-17T10:21:18.409297Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-17T10:21:18.409316Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "f690f00b-d87b-4018-98a4-7600e745bf6a",
    unitName: "test unit",
    isActive: true,
    description: "edfv",
    createdAt: "2025-10-24T10:04:21.534601Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T10:04:21.534619Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "4d5bc7dd-69c2-44d5-89f1-e6bd5de2f5a3",
    unitName: "unit new",
    isActive: true,
    description: "unit 2",
    createdAt: "2025-10-24T09:56:03.300112Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T09:56:03.300125Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "f690f00b-d87b-4018-98a4-7600e745bf6a",
    unitName: "test unit",
    isActive: true,
    description: "edfv",
    createdAt: "2025-10-24T10:04:21.534601Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T10:04:21.534619Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "4d5bc7dd-69c2-44d5-89f1-e6bd5de2f5a3",
    unitName: "unit new",
    isActive: true,
    description: "unit 2",
    createdAt: "2025-10-24T09:56:03.300112Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T09:56:03.300125Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "f690f00b-d87b-4018-98a4-7600e745bf6a",
    unitName: "test unit",
    isActive: true,
    description: "edfv",
    createdAt: "2025-10-24T10:04:21.534601Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T10:04:21.534619Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "4d5bc7dd-69c2-44d5-89f1-e6bd5de2f5a3",
    unitName: "unit new",
    isActive: true,
    description: "unit 2",
    createdAt: "2025-10-24T09:56:03.300112Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T09:56:03.300125Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "f690f00b-d87b-4018-98a4-7600e745bf6a",
    unitName: "test unit",
    isActive: true,
    description: "edfv",
    createdAt: "2025-10-24T10:04:21.534601Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T10:04:21.534619Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
  {
    unitId: "4d5bc7dd-69c2-44d5-89f1-e6bd5de2f5a3",
    unitName: "unit new",
    isActive: true,
    description: "unit 2",
    createdAt: "2025-10-24T09:56:03.300112Z",
    createdBy: "Abhishek ",
    updatedAt: "2025-10-24T09:56:03.300125Z",
    updatedBy: "Abhishek ",
    actionSource: "API",
  },
];
export const products: ProductSchema[] = [
  {
    categoryName: "Electronics",
    subCategoryName: "Mobile Phones",
    productName: "iPhone 14 Pro",
    stockEffect: true,
    productId: "PROD001",
  },
  {
    categoryName: "Home Appliances",
    subCategoryName: "Kitchen",
    productName: "Microwave Oven",
    stockEffect: false,
    productId: "PROD002",
  },
  {
    categoryName: "Furniture",
    subCategoryName: "Living Room",
    productName: "Wooden Coffee Table",
    stockEffect: true,
    productId: "PROD003",
  },
  {
    categoryName: "Stationery",
    subCategoryName: "Office Supplies",
    productName: "A4 Paper Pack",
    stockEffect: true,
    productId: "PROD004",
  },
  {
    categoryName: "Writing Instruments",
    subCategoryName: "Luxury Pens > Ballpoint Pens",
    productName: "Pen",
    stockEffect: true,
    productId: "PDCTID003",
  },
  {
    categoryName: "Fashion",
    subCategoryName: "Men's Clothing",
    productName: "Denim Jacket",
    stockEffect: false,
    productId: "PROD005",
  },
];

