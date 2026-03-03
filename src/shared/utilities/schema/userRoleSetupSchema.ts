export const userRoleFormSchema = {
  layout: {
    cssClass: "group-role-form",
    columnCount: "1",
    layoutOptions: [
      {
        type: "list",
        steps: [
          {
            id: "primaryInfo",
            order: "1",
            title: "Primary Information",
            sectionId: ["primaryInfo"],
            description: ""
          },
          {
            id: "rolesResponsibility",
            order: "2",
            title: "Roles & Responsibility",
            sectionId: ["rolesResponsibility"],
            description: ""
          },
          {
            id: "roleAssignments",
            order: "3",
            title: "Access Control",
            sectionId: ["roleAssignments"],
            description: ""
          }
        ]
      }
    ]
  },
  sections: [
    {
      id: "primaryInfo",
      order: "1",
      title: "Primary Information",
      fields: [
        {
          id: "userId",
          name: "userId",
          type: "TEXT",
          label: "User ID",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the user ID",
          editability: "",
          placeholder: "e.g., U1001",
          validations: [{ type: "required", value: "true", message: "User ID is required" }],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "fullName",
          name: "fullName",
          type: "TEXT",
          label: "Full Name",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the full name",
          editability: "",
          placeholder: "e.g., John Doe",
          validations: [{ type: "required", value: "true", message: "Full name is required" }],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "username",
          name: "username",
          type: "TEXT",
          label: "Username",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter a username",
          editability: "",
          placeholder: "e.g., johndoe",
          validations: [{ type: "required", value: "true", message: "Username is required" }],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "password",
          name: "password",
          type: "PASSWORD",
          label: "Password",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter a secure password",
          editability: "",
          placeholder: "••••••••",
          validations: [{ type: "required", value: "true", message: "Password is required" }],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "email",
          name: "email",
          type: "EMAIL",
          label: "Email Address",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter a valid email address",
          editability: "",
          placeholder: "e.g., john@example.com",
          validations: [
            { type: "required", value: "true", message: "Email is required" },
            { type: "email", value: "true", message: "Enter a valid email" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "contactNumber",
          name: "contactNumber",
          type: "TEXT",
          label: "Contact Number",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter mobile or phone number",
          editability: "",
          placeholder: "e.g., +91-9876543210",
          validations: [
            { type: "required", value: "true", message: "Contact number is required" },
            { type: "pattern", value: "^[0-9+\\-\\s]+$", message: "Invalid contact number format" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        }
      ],
      layout: {
        cssClass: "primary-info-section",
        collapsible: "true",
        columnCount: "2",
        defaultCollapsed: "false"
      },
      description: ""
    },
    {
      id: "rolesResponsibility",
      order: "2",
      title: "Roles & Responsibility",
      fields: [
        {
          id: "branchList",
          name: "branchList",
          type: "MULTISELECT",
          label: "branchList",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Select the branchList",
          editability: "",
          placeholder: "Select branchList",
          validations: [],
          defaultValue: "",
          conditionalDisplay: "",
          dataSource: {
            type: "STATIC",
            dependsOn: [],
            data: [
              {
                value: "1",
                label: "Mumbai HQ"
              },
              {
                value: "2",
                label: "Delhi Office"
              },
              {
                value: "3",
                label: "Bangalore Office"
              }
            ]
          }
        },
        {
          id: "department",
          name: "department",
          type: "SELECT",
          label: "Department",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Select department",
          editability: "",
          placeholder: "Select department",
          validations: [],
          defaultValue: "",
          conditionalDisplay: "",
          dataSource: {
            type: "STATIC",
            dependsOn: [],
            data: [
              {
                value: "1",
                label: "Marketing"
              },
              {
                value: "2",
                label: "Sales"
              },
              {
                value: "3",
                label: "Finance"
              },
              {
                value: "4",
                label: "Operations"
              },
              {
                value: "5",
                label: "HR"
              }
            ]
          }
        },
        {
          id: "designation",
          name: "designation",
          type: "SELECT",
          label: "Designation",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Select designation",
          editability: "",
          placeholder: "Select designation",
          validations: [],
          defaultValue: "",
          conditionalDisplay: "",
          dataSource: {
            type: "STATIC",
            dependsOn: [],
            data: [
              {
                value: "1",
                label: "Manager"
              },
              {
                value: "2",
                label: "Senior Executive"
              },
              {
                value: "3",
                label: "Executive"
              },
              {
                value: "4",
                label: "Associate"
              }
            ]
          }
        },
        {
          id: "reportingTo",
          name: "reportingTo",
          type: "SELECT",
          label: "Reporting to",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Select reporting authority",
          editability: "",
          placeholder: "Select reporting to",
          validations: [],
          defaultValue: "",
          conditionalDisplay: "",
          dataSource: {
            type: "STATIC",
            dependsOn: [],
            data: [
              {
                value: "John",
                label: "John Smith (Director)"
              },
              {
                value: "Sarah",
                label: "Sarah Johnson (VP)"
              },
              {
                value: "Michael",
                label: "Michael Brown (Manager)"
              }
            ]
          }
        },
        {
          id: "accessLevel",
          name: "accessLevel",
          type: "SELECT",
          label: "Access Level",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Level of access granted",
          editability: "",
          placeholder: "Select Access",
          validations: [],
          defaultValue: "",
          conditionalDisplay: "",
          dataSource: {
            type: "STATIC",
            dependsOn: [],
            data: [
              {
                value: "admin",
                label: "Admin"
              },
              {
                value: "user",
                label: "User"
              }
            ]
          }
        },
        {
          id: "workingTime",
          name: "workingTime",
          type: "TIMERANGE",
          label: "Working Time",
          hidden: "false",
          layout: { columnCount: "2", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Select working hours",
          editability: "",
          placeholder: "",
          validations: [{ type: "required", value: "true", message: "Working time is required" }],
          defaultValue: { from: "10:00", to: "19:00" },
          conditionalDisplay: ""
        },
        {
          id: "ipAddress",
          name: "ipAddress",
          type: "TEXT",
          label: "IP Address for Login",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Allowed IP address",
          editability: "",
          placeholder: "e.g., 192.168.0.1",
          validations: [],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "status",
          name: "status",
          type: "SELECT",
          label: "Status",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Current user status",
          editability: "",
          placeholder: "Select Status",
          validations: [],
          defaultValue: "Active",
          conditionalDisplay: "",
          dataSource: {
            type: "STATIC",
            dependsOn: [],
            data: [
              {
                value: "1",
                label: "Active"
              },
              {
                value: "0",
                label: "Inactive"
              }
            ]
          }
        }
      ],
      layout: {
        cssClass: "roles-responsibility-section",
        collapsible: "true",
        columnCount: "2",
        defaultCollapsed: "false"
      },
      description: ""
    },
    {
      id: "roleAssignments",
      order: "3",
      title: "Access Control",
      fields: [],
      layout: {
        cssClass: "role-assignments-section",
        collapsible: "true",
        columnCount: "1",
        defaultCollapsed: "false"
      },
      description: "Assign roles"
    }
  ],
  submitButtonText: "Save Role"
};