export const groupRoleFormSchema = {
  layout: {
    cssClass: "group-role-form",
    columnCount: "1",
    layoutOptions: [
      {
        type: "list",
        steps: [
          {
            id: "groupDetails",
            order: "1",
            title: " Role Group Details",
            sectionId: ["groupDetails"],
            description: ""
          },
          {
            id: "roleAssignments",
            order: "2",
            title: "Assigning Roles",
            sectionId: ["roleAssignments"],
            description: ""
          }
        ]
      }
    ]
  },
  sections: [
    {
      id: "groupDetails",
      order: "1",
      title: "Role Group Details",
      fields: [
        {
          id: "groupName",
          name: "groupName",
          type: "TEXT",
          label: "Role Group Name",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the group name",
          editability: "",
          placeholder: "e.g., HR Group",
          validations: [
            { type: "required", value: "true", message: "Group name is required" },
            { type: "minLength", value: "2", message: "Group name must be at least 2 characters long" },
            { type: "maxLength", value: "100", message: "Group name must be under 100 characters" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "groupCode",
          name: "groupCode",
          type: "TEXT",
          label: "Role Group ID",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the group code",
          editability: "",
          placeholder: "e.g., HR001",
          validations: [
            { type: "required", value: "true", message: "Group code is required" },
            { type: "minLength", value: "3", message: "Group code must be at least 3 characters long" },
            { type: "maxLength", value: "10", message: "Group code must be under 10 characters" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "description",
          name: "description",
          type: "TEXTAREA",
          label: "Roles Description",
          hidden: "false",
          layout: { columnCount: "4", labelPosition: "top" },
          cssClass: "textarea-highlight",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the group description",
          editability: "",
          placeholder: "e.g., Human Resources Group",
          validations: [
            { type: "required", value: "true", message: "Description is required" },
            { type: "maxLength", value: "200", message: "Description must be under 200 characters" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        }
      ],
      layout: { cssClass: "group-details-section", collapsible: "true", columnCount: "2", defaultCollapsed: "false" },
      description: ""
    },
    {
      id: "roleAssignments",
      order: "2",
      title: "Role Assignments",
      fields: [],
      layout: { cssClass: "role-assignments-section", collapsible: "true", columnCount: "1", defaultCollapsed: "false" },
      description: "Assign roles to the group"
    }
  ],
  submitButtonText: "Save Group Role"
};






export const roleFormSchema = {
  layout: {
    cssClass: "group-role-form",
    columnCount: "1",
    layoutOptions: [
      {
        type: "list",
        steps: [
          {
            id: "groupDetails",
            order: "1",
            title: "Role Details",
            sectionId: ["groupDetails"],
            description: ""
          },
          {
            id: "roleAssignments",
            order: "2",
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
      id: "groupDetails",
      order: "1",
      title: "Role Details",
      fields: [
        {
          id: "groupName",
          name: "groupName",
          type: "TEXT",
          label: "Role Name",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the role name",
          editability: "",
          placeholder: "e.g., HR",
          validations: [
            { type: "required", value: "true", message: "Role name is required" },
            { type: "minLength", value: "2", message: "Role name must be at least 2 characters long" },
            { type: "maxLength", value: "100", message: "Role name must be under 100 characters" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "groupCode",
          name: "groupCode",
          type: "TEXT",
          label: "Role ID",
          hidden: "false",
          layout: { columnCount: "1", labelPosition: "top" },
          cssClass: "",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the role code",
          editability: "",
          placeholder: "e.g., HR001",
          validations: [
            { type: "required", value: "true", message: "Role code is required" },
            { type: "minLength", value: "3", message: "Role code must be at least 3 characters long" },
            { type: "maxLength", value: "10", message: "Role code must be under 10 characters" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        },
        {
          id: "description",
          name: "description",
          type: "TEXTAREA",
          label: "Roles Description",
          hidden: "false",
          layout: { columnCount: "4", labelPosition: "top" },
          cssClass: "textarea-highlight",
          dependsOn: [],
          helperText: "",
          visibility: "true",
          description: "Enter the role description",
          editability: "",
          placeholder: "e.g., Human Resources",
          validations: [
            { type: "required", value: "true", message: "Description is required" },
            { type: "maxLength", value: "200", message: "Description must be under 200 characters" }
          ],
          defaultValue: "",
          conditionalDisplay: ""
        }
      ],
      layout: { cssClass: "group-details-section", collapsible: "true", columnCount: "2", defaultCollapsed: "false" },
      description: ""
    },
    {
      id: "roleAssignments",
      order: "2",
      title: "Access Control",
      fields: [],
      layout: { cssClass: "role-assignments-section", collapsible: "true", columnCount: "1", defaultCollapsed: "false" },
      description: "Assign roles"
    }
  ],
  submitButtonText: "Save Role"
};