export const designationFormSchema = {
    layout: {
      cssClass: "designation-form",
      columnCount: "1",
      layoutOptions: [
        {
          type: "list",
          steps: [
            {
              id: "designationDetails",
              order: "1",
              title: "Designation Details",
              sectionId: ["designationDetails"],
              description: ""
            }
          ]
        }
      ]
    },
    sections: [
      {
        id: "designationDetails",
        order: "1",
        title: "Designation Details",
        fields: [
          {
            id: "designationName",
            name: "designationName",
            type: "TEXT",
            label: "Designation Name",
            hidden: "false",
            layout: {
              columnCount: "1",
              labelPosition: "top"
            },
            cssClass: "",
            dependsOn: [],
            helperText: "",
            visibility: "true",
            description: "Enter the designation title",
            editability: "",
            placeholder: "e.g., Assistant Manager",
            validations: [
              {
                type: "required",
                value: "true",
                message: "Designation name is required"
              },
              {
                type: "minLength",
                value: "2",
                message: "Designation name must be at least 2 characters long"
              },
              {
                type: "maxLength",
                value: "100",
                message: "Designation name must be under 100 characters"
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
            id: "designationCode",
            name: "designationCode",
            type: "TEXT",
            label: "Designation Code",
            hidden: "false",
            layout: {
              columnCount: "1",
              labelPosition: "top"
            },
            cssClass: "",
            dependsOn: [],
            helperText: "",
            visibility: "true",
            description: "Enter the designation code",
            editability: "",
            placeholder: "e.g., 004",
            validations: [
              {
                type: "required",
                value: "true",
                message: "Designation code is required"
              },
              {
                type: "minLength",
                value: "2",
                message: "Designation code must be at least 2 characters long"
              },
              {
                type: "maxLength",
                value: "10",
                message: "Designation code must be under 10 characters"
              },
              {
                type: "pattern",
                value: "^[A-Za-z0-9]+$",
                message: "Designation code can only contain letters and numbers"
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
              columnCount: "1",
              labelPosition: "top"
            },
            cssClass: "",
            dependsOn: [],
            selectAll: "false",
            dataSource: {
              data: [],
              type: "STATIC",
              dependsOn: []
            },
            helperText: "",
            visibility: "true",
            allowCreate: "false",
            createLabel: "Add department",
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
            id: "parentDesignation",
            name: "parentDesignation",
            type: "SELECT",
            label: "Parent Designation",
            hidden: "false",
            layout: {
              columnCount: "1",
              labelPosition: "top"
            },
            cssClass: "",
            dependsOn: ["parentDepartment"],
            selectAll: "false",
            dataSource: {
              data: [],
              type: "STATIC",
              dependsOn: ["parentDepartment"]
            },
            helperText: "",
            visibility: "true",
            allowCreate: "false",
            createLabel: "Add new designation",
            description: "Select the parent designation",
            editability: "",
            placeholder: "Select parent designation",
            validations: [],
            defaultValue: "",
            displayFields: ["label"],
            maxSelections: "1",
            conditionalDisplay: "parentDepartment !== ''"
          },
          {
            id: "reportingTo",
            name: "reportingTo",
            type: "SELECT",
            label: "Reporting To",
            hidden: "false",
            layout: {
              columnCount: "1",
              labelPosition: "top"
            },
            cssClass: "",
            dependsOn: [],
            selectAll: "false",
            dataSource: {
              data: [{
                value: "manager1",
                label: "Manager 1"
             
              },
              {
                value: "manager2",
                label: "Manager 2"
              }
              ,
              {
                value: "manager3",
                label: "Manager 3"
              }
              ,
              {
                value: "manager4",
                label: "Manager 4"
              }
            ],
              type: "STATIC",
              dependsOn: []
            },
            helperText: "",
            visibility: "true",
            allowCreate: "false",
            createLabel: "Add person",
            description: "Select the reporting manager",
            editability: "",
            placeholder: "Select reporting person",
            validations: [],
            defaultValue: "",
            displayFields: ["label"],
            maxSelections: "1",
            conditionalDisplay: ""
          },
          {
            id: "hrSalaryCode",
            name: "hrSalaryCode",
            type: "TEXT",
            label: "HR Salary Code",
            hidden: "false",
            layout: {
              columnCount: "1",
              labelPosition: "top"
            },
            cssClass: "",
            dependsOn: [],
            helperText: "",
            visibility: "true",
            description: "Enter HR salary code",
            editability: "",
            placeholder: "e.g., 004",
            validations: [],
            defaultValue: "",
            conditionalDisplay: ""
          },
          {
            id: "workingTime",
            name: "workingTime",
            type: "TIMERANGE",
            label: "Working Time",
            hidden: "false",
            layout: {
              columnCount: "3",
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
              from: { hour: 10, minute: 0, meridiem: "AM" },
              to: { hour: 7, minute: 0, meridiem: "PM" }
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
              columnCount: "3",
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
          cssClass: "designation-details-section",
          collapsible: "true",
          columnCount: "3",
          defaultCollapsed: "false"
        },
        description: ""
      }
    ],
    submitButtonText: "Create Designation"
  };
  