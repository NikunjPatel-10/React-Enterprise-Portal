export const departmentFormSchema = {
  layout: {
    cssClass: "department-form",
    columnCount: "1",
    layoutOptions: [
      {
        type: "list",
        steps: [
          {
            id: "departmentDetails",
            order: "1",
            title: "Department Details",
            sectionId: ["departmentDetails"],
            description: ""
          },
          {
            id: "contactDetails",
            order: "3",
            title: "Contact Details",
            sectionId: ["contactDetails"],
            description: ""
          }
        ]
      }
    ]
  },
  sections: [
    {
      id: "departmentDetails",
      order: "1",
      title: "Department Details",
      fields: [
        {
          id: "departmentTitle",
          name: "departmentTitle",
          type: "TEXT",
          label: "Department Title",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the department title",
          editability: "",
          placeholder: "e.g., Operations",
          validations: [
            {
              type: "required",
              value: "true",
              message: "Department title is required"
            },
            {
              type: "minLength",
              value: "2",
              message: "Department title must be at least 2 characters long"
            },
            {
              type: "maxLength",
              value: "100",
              message: "Department title must be under 100 characters"
            },
            {
  type: "pattern",
  value: "^[A-Za-z0-9 !@#$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>/?`~]*$",
  message: "Department title can contain letters, numbers, spaces, and special characters"
}

          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "departmentCode",
          name: "departmentCode",
          type: "TEXT",
          label: "Department Code",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the department code",
          editability: "",
          placeholder: "e.g., 003",
          validations: [
            {
              type: "required",
              value: "true",
              message: "Department code is required"
            },
            {
              type: "minLength",
              value: "3",
              message: "Department code must be at least 3 characters long"
            },
            {
              type: "maxLength",
              value: "10",
              message: "Department code must be under 10 characters"
            },
            {
              type: "pattern",
              value: "^[A-Za-z0-9]+$",
              message: "Department code can only contain letters and numbers"
            }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "parentDepartment",
          name: "parentDepartment",
          type: "SELECT",
          label: "Parent Department",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          selectAll: "false",
          dataSource: {
            data: [
            ],
            type: "STATIC",
            dependsOn: []
          },
          helperText: "",
          visibility: "true",
          allowCreate: "false",
          createLabel: "Add other department",
          description: "Select the parent department",
          editability: "",
          placeholder: "Select parent department",
          validations: [],
          defaultValue: "",
          displayFields: ["label"],
          maxSelections: "1",
          conditionalDisplay: ""
        },
         {
          id: "workingTime",
          name: "workingTime",
          type: "TIMERANGE",
          label: "Working Time",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Select working hours",
          editability: "",
          placeholder: "",
          validations: [],
          defaultValue: {
            from: { hour: 10, minute: 0, meridiem: 'AM' },
            to: { hour: 7, minute: 0, meridiem: 'PM' }
          },
          conditionalDisplay: ""
        },
        {
          id: "rolesAndResponsibilities",
          name: "rolesAndResponsibilities",
          type: "TEXTAREA",
          label: "Roles and Responsibilities",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "textarea-highlight",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Describe the roles and responsibilities",
          editability: "",
          placeholder: "Enter roles and responsibilities",
          validations: [
            {
              type: "required",
              value: "true",
              message: "Roles and responsibilities are required"
            },
            {
              type: "maxLength",
              value: "200",
              message: "Roles and responsibilities must be under 200 characters"
            },
            {
              type: "pattern",
              value: "^[A-Za-z0-9.,'\"()\\s]+$",
              message: "Only letters, numbers, and basic punctuation allowed"
            }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        }
      ],
      layout: {
        cssClass: "department-details-section",
        collapsible: "true",
        columnCount: "2",
        defaultCollapsed: "false"
      },
      description: ""
    },
    {
      id: "contactDetails",
      order: "2",
      title: "Contact Details",
      fields: [
        {
          id: "contactPersonName",
          name: "contactPersonName",
          type: "TEXT",
          label: "Contact Person Name",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the contact person's full name",
          editability: "",
          placeholder: "e.g., Arun Kumar",
          validations: [
            {
              type: "required",
              value: "true",
              message: "Contact person name is required"
            },
            {
              type: "minLength",
              value: "2",
              message: "Contact person name must be at least 2 characters long"
            },
            {
              type: "maxLength",
              value: "100",
              message: "Contact person name must be under 100 characters"
            },
            {
              type: "pattern",
              value: "^[A-Za-z ]+$",
              message: "Contact person name can only contain letters and spaces"
            }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "contactNumber",
          name: "contactNumber",
          type: "TEL",
          label: "Contact Number",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter contact number",
          editability: "",
          placeholder: "e.g., 9876543210",
          validations: [
            {
              type: "required",
              value: "true",
              message: "Contact number is required"
            },
            {
              type: "minLength",
              value: "10",
              message: "Contact number must be at least 10 digits"
            },
            {
              type: "pattern",
              value: "^\\d{10}$",
              message: "Please enter a valid 10-digit phone number"
            }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "emailAddress",
          name: "emailAddress",
          type: "EMAIL",
          label: "Email Address",
          hidden: "false",
          layout: {
            columnCount: "2",
            labelPosition: "top"
          },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter email address",
          editability: "",
          placeholder: "e.g., abc.company@gmail.com",
          validations: [
            {
              type: "required",
              value: "true",
              message: "Email address is required"
            },
            {
              type: "pattern",
              value: "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
              message: "Please enter a valid email address format"
            }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        }
      ],
      layout: {
        cssClass: "contact-details-section",
        collapsible: "true",
        columnCount: "2",
        defaultCollapsed: "false"
      },
      description: ""
    }
  ],

  submitButtonText: "Create Department"
};