export const newEmployeeFormSchema =
    {
      "formTitle": "New Employee Form",
      "formDescription": "Use this form to onboard a new employee into the ERP system.",
      "submitButtonText": "Submit Application",
      "layout": {
        "cssClass": "job-application-form",
        "columnCount": "1",
        "defaultLayout": "list",
        "layoutOptions": [
          {
            "type": "stepper",
            "steps": [
              {
                "id": "primaryInfo",
                "order": "1",
                "title": "Primary Information",
                "icon": "Company",
                "sectionId": [
                  "primaryInfoSection",
                  "primaryAddressSection"
                ],
                "description": ""
              },
              {
                "id": "contactInfo",
                "order": "2",
                "title": "Contact Info",
                "icon": "Contact",
                "sectionId": [
                  "contactInfoSection"
                ],
                "description": ""
              },
              {
                "id": "bankDetailsInfo",
                "order": "3",
                "title": "Bank Details",
                "icon": "Bank",
                "sectionId": [
                  "bankDetailSection"
                ],
                "description": ""
              },
              {
                "id": "SalaryAndOtherInformation",
                "order": "4",
                "title": "Salary & Other information",
                "icon": "Statutory",
                "sectionId": [
                  "SalaryAndOtherInformationSection"
                ],
                "description": ""
              }
            ]
          },
          {
            "type": "list",
            "steps": [
              {
                "id": "primaryInfo",
                "order": "1",
                "title": "Primary Information",
                "icon": "Company",
                "sectionId": [
                  "primaryInfoSection"
                ],
                "description": ""
              },
              {
                "id": "primaryaddressInfo",
                "order": "2",
                "title": "Address Information",
                "icon": "Address",
                "sectionId": [
                  "primaryAddressSection"
                ],
                "description": ""
              },
              {
                "id": "contactInfo",
                "order": "3",
                "title": "Contact Info",
                "icon": "Contact",
                "sectionId": [
                  "contactInfoSection"
                ],
                "description": ""
              },
              {
                "id": "bankDetailsInfo",
                "order": "4",
                "title": "Bank Details",
                "icon": "Bank",
                "sectionId": [
                  "bankDetailSection"
                ],
                "description": ""
              },
              {
                "id": "SalaryAndOtherInformation",
                "order": "5",
                "title": "Salary & Other information",
                "icon": "Statutory",
                "sectionId": [
                  "SalaryAndOtherInformationSection"
                ],
                "description": ""
              }
            ]
          }
        ]
      },
      "sections": [
        {
          "id": "primaryInfoSection",
          "order": "1",
          "title": "Primary Information",
          "fields": [
            {
              "id": "profileImage",
              "name": "profileImage",
              "type": "ATTACHMENT",
              "label": "Profile Image",
              "hidden": "false",
              "layout": {
                "columnCount": "4",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Upload a profile image",
                "Accepted formats: JPG, JPEG, or PNG",
                "Maximum file size: 5 MB",
                "Only 1 image can be uploaded",
                "Example: profile.jpg"
              ],
              "visibility": "true",
              "description": "Upload or select a professional profile photo.",
              "editability": "",
              "placeholder": "Click Here To Upload Image",
              "defaultValue": "",
              "allowedFileTypes": [
                ".png",
                ".jpg",
                ".jpeg"
              ],
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A profile picture is required to proceed."
                },
                {
                  "type": "fileSize",
                  "value": "5242880",
                  "message": "File size must be 5 MB or smaller. Please choose a smaller file to upload."
                }
              ],
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "maxNumberOfFiles": 1,
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "branch",
              "name": "branch",
              "type": "BRANCH",
              "searchable":"true",
              "multiSelect":"true",
              "pagination":"true",
              "pageSize":"100",
              "label": "Branch",
              "value": "",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "options": [],
              "cssClass": "",
              "disabled": false,
              "required": false,
              "dependsOn": [],
              "selectAll": "false",
              "helperText": [
              ],
              "visibility": "",
              "allowCreate": "",
              "createLabel": "",
              "description": "Select your branch",
              "editability": "",
              "placeholder": "Select branch",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A branch is required to proceed."
                }
              ],
              "defaultValue": "",
              "displayFields": [
                "label"
              ],
              "isSystemField": true,
              "maxSelections": "1",
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
            },
            {
              "id": "panNumber",
              "name": "panNumber",
              "type": "TEXT",
              "label": "PAN Number",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "full-width",
              "dependsOn": [],
              "formatter": "(XXX) XXX-XXXX",
              "helperText": [
                "Enter a PAN number",
                "Must be 10 characters",
                "Can include letters and numbers only",
                "PAN number is locked after submission and cannot be modified",
                "PAN number can only be edited in 'draft' or 'looking for more' status",
                "Example: ABCDE1234F"
              ],
              "visibility": "true",
              "description": "Enter your full legal name as shown on government ID.",
              "editability": "isDraftForApprovedRecord === false",
              "placeholder": "e.g., ABCDE1234F",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A PAN number is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Z]{3}[CPHFATBLJG][A-Z][0-9]{4}[A-Z]$",
                  "message": "Please enter a valid PAN number."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "employeeName",
              "name": "employeeName",
              "type": "TEXT",
              "label": "Employee Name",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Enter your full legal name as shown on government ID",
                "Can include letters and spaces",
                "Must be between 2 and 100 characters",
                "Example: John Doe"
              ],
              "visibility": "true",
              "description": "Enter your full legal name as shown on government ID",
              "editability": "",
              "placeholder": "e.g., John Doe",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "An employee name is required to proceed."
                },
                {
                  "type": "minLength",
                  "value": "2",
                  "message": "Employee name must be at least 2 characters"
                },
                {
                  "type": "maxLength",
                  "value": "100",
                  "message": "Employee name can not exceed 100 characters"
                },
                {
                  "type": "pattern",
                  "value": "^[A-Za-z\\s]+$",
                  "message": "Please enter a valid employee name."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "step": "",
              "formatter": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "nickName",
              "name": "nickName",
              "type": "TEXT",
              "label": "Nick Name",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "formatter": "(XXX) XXX-XXXX",
              "helperText": [
                "Enter your preferred nickname",
                "Can include only letters and spaces (2–100 characters)",
                "Example: Johnny"
              ],
              "visibility": "true",
              "description": "Enter your full legal name as shown on government ID",
              "editability": "isDraftForApprovedRecord === false",
              "placeholder": "e.g., John Doe",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A nick name is required to proceed."
                },
                {
                  "type": "minLength",
                  "value": "2",
                  "message": "Nick name must be at least 2 characters."
                },
                {
                  "type": "maxLength",
                  "value": "100",
                  "message": "Nick name cannot exceed 100 characters."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Za-z ]+$",
                  "message": "Please enter a valid nick name."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "aadharNumber",
              "name": "aadharNumber",
              "type": "NUMBER",
              "label": "Aadhar Number",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "full-width",
              "dependsOn": [],
              "formatter": "XXXX-XXXX-XXXX",
              "helperText": [
                "Enter your 12-digit Aadhar number as shown on your Aadhar card",
                "Numbers only, no letters or special characters",
                "You can type continuously or use spaces/dashes for readability",
                "Example: 123456789123"
              ],
              "visibility": "true",
              "description": "Enter your 12-digit Aadhar number as shown on your Aadhar card",
              "editability": "",
              "placeholder": "e.g., 123456789123",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "An aadhar number is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^[0-9]{4}\\s?[0-9]{4}\\s?[0-9]{4}$",
                  "message": "Please enter a valid aadhar number."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "itemLabelTemplate": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "department",
              "name": "department",
              "type": "DEPARTMENT",
              "label": "Department",
              "searchable":"false",
              "multiSelect":"false",
              "pagination":"false",
              "pageSize":"100",
              "value": "",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "options": [],
              "cssClass": "",
              "disabled": false,
              "required": false,
              "dependsOn": [],
              "selectAll": "false",
              "helperText": [
                "Select your department from the list",
                "You can search for the department by name",
                "Example: Operations"
              ],
              "visibility": "",
              "allowCreate": "",
              "createLabel": "",
              "description": "Select your department",
              "editability": "",
              "placeholder": "Select Department",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A department is required to proceed."
                }
              ],
              "defaultValue": "",
              "displayFields": [
                "label"
              ],
              "isSystemField": true,
              "maxSelections": "1",
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
            },
            {
              "id": "designation",
              "name": "designation",
              "type": "DESIGNATION",
              "label": "Designation",
              "searchable":"true",
              "multiSelect":"false",
              "pagination":"false",
              "pageSize":"100",
              "value": "",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "options": [],
              "cssClass": "",
              "disabled": false,
              "required": false,
              "dependsOn": ["department"],
              "selectAll": "false",
              "helperText": [
                "Select your designation from the list",
                "You can search for the designation by name",
                "Example: Manager"
              ],
              "visibility": "",
              "allowCreate": "",
              "createLabel": "",
              "description": "Select your designation",
              "editability": "",
              "placeholder": "Select Designation",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A designation is required to proceed."
                }
              ],
              "defaultValue": "",
              "displayFields": [
                "label"
              ],
              "isSystemField": true,
              "maxSelections": "1",
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
            },
            {
              "id": "openingBalance",
              "name": "OpeningBalance",
              "type": "NUMBER",
              "label": "Opening Balance",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Enter the opening balance amount in numbers only",
                "No letters, symbols, or decimals are allowed",
                "Example: 1000"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., 0000",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A Opening balance is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^\\d{1,13}(\\.\\d{1,2})?$",
                  "message": "Please enter a valid opening balance (up to 13 digits and 2 decimal places)."
                }
              ],
              "defaultValue": "0",
              "isSystemField": true,
              "validateOnlyIf": "primaryInfoSection.openingBalanceType !== ''",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "openingBalanceType",
              "name": "Opening Balance Type",
              "type": "SELECT",
              "label": "Opening Balance Type",
              "value": "",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "options": [],
              "cssClass": "",
              "disabled": false,
              "required": false,
              "dependsOn": [],
              "selectAll": "",
              "dataSource": {
                "data": [
                  {
                    "label": "Credit",
                    "value": "CREDIT",
                    "description": ""
                  },
                  {
                    "label": "Debit",
                    "value": "DEBIT",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "method": "",
                "endpoint": "",
                "minChars": 0,
                "dependsOn": [],
                "debounceMs": 0,
                "searchParam": "",
                "responseMapping": {
                  "items": [],
                  "label": "",
                  "value": "",
                  "description": ""
                }
              },
              "helperText": [],
              "visibility": "",
              "allowCreate": "",
              "createLabel": "",
              "description": "",
              "editability": "",
              "placeholder": "Select Any Option",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A Opening balance type is required to proceed."
                }
              ],
              "defaultValue": "DEBIT",
              "displayFields": [],
              "isSystemField": true,
              "maxSelections": "",
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": []
            }
          ],
          "layout": {
            "cssClass": "personal-info-section",
            "collapsible": "true",
            "columnCount": "4",
            "defaultCollapsed": "false"
          },
          "description": ""
        },
        {
          "id": "primaryAddressSection",
          "order": "2",
          "title": "Primary Address Information",
          "fields": [
            {
              "id": "repeatablePrimaryAddressSection",
              "name": "repeatablePrimaryAddressSection",
              "type": "REPEATING_SECTION",
              "label": "Primary Address Section",
              "title": "Primary Address Section",
              "fields": [
                {
                  "id": "addressType",
                  "name": "Address Type",
                  "type": "SELECT",
                  "label": "Address Type",
                  "value": "",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "options": [],
                  "cssClass": "",
                  "disabled": false,
                  "required": false,
                  "dependsOn": [],
                  "selectAll": "",
                  "dataSource": {
                    "data": [
                      {
                        "label": "Primary",
                        "value": "Primary",
                        "description": ""
                      },
                      {
                        "label": "Delivery",
                        "value": "Delivery",
                        "description": ""
                      },
                      {
                        "label": "Others",
                        "value": "Others",
                        "description": ""
                      }
                    ],
                    "type": "STATIC",
                    "method": "",
                    "endpoint": "",
                    "minChars": 0,
                    "dependsOn": [],
                    "debounceMs": 0,
                    "searchParam": "",
                    "responseMapping": {
                      "items": [],
                      "label": "",
                      "value": "",
                      "description": ""
                    }
                  },
                  "helperText": [],
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "An address type is required to proceed."
                    },
                    {
                      "type": "uniqueInRepeatingSection",
                      "value": "Primary",
                      "message": "Only one primary address is permitted per customer."
                    }
                  ],
                  "visibility": "",
                  "allowCreate": "",
                  "createLabel": "",
                  "description": "",
                  "editability": "",
                  "placeholder": "Address Type",
                  "defaultValue": "",
                  "displayFields": [],
                  "isSystemField": true,
                  "maxSelections": "",
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressName !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].country !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].state !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].city !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].pin !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].registeredAddress !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "addressName",
                  "name": "Address Name",
                  "step": "1",
                  "type": "TEXT",
                  "label": "Address Name",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "disabled": "false",
                  "dependsOn": [],
                  "helperText": [
                    "Enter the registered address",
                    "Allowed characters: letters, numbers, spaces, and , . / # - '",
                    "Example: 123 Main Street, Block A"
                  ],
                  "visibility": "true",
                  "description": "",
                  "editability": "",
                  "placeholder": "e.g., 123 Main Street",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A registered address is required to proceed."
                    },
                    {
                      "type": "pattern",
                      "value": "^[a-zA-Z0-9\\s,./#\\-']+$",
                      "message": "Please enter a valid registered address."
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressType !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].country !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].state !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].city !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].pin !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].registeredAddress !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "country",
                  "name": "country",
                  "type": "SELECT_SEARCH",
                  "label": "Country",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "dependsOn": [],
                  "selectAll": "false",
                  "dataSource": {
                    "data": [
                      {
                        "label": "name",
                        "value": "id",
                        "description": ""
                      }
                    ],
                    "type": "API",
                    "method": "GET",
                    "endpoint": "/enterprise/enterprise/countries",
                    "minChars": 0,
                    "bodyParams": {},
                    "debounceMs": 300,
                    "searchParam": "",
                    "responseMapping": {
                      "items": [
                        {
                          "currency": "",
                          "isActive": true,
                          "countryId": 0,
                          "phoneCode": "",
                          "countryCode": "",
                          "countryName": ""
                        }
                      ],
                      "label": "countryName",
                      "value": "countryId",
                      "description": ""
                    }
                  },
                  "helperText": [],
                  "visibility": "true",
                  "allowCreate": "false",
                  "createLabel": "",
                  "description": "Select your country of residence",
                  "editability": "",
                  "placeholder": "Select Country",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A country is required to proceed."
                    }
                  ],
                  "defaultValue": "",
                  "displayFields": [
                    "label"
                  ],
                  "isSystemField": true,
                  "maxSelections": "1",
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressName !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].addressType !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].state !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].city !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].pin !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].registeredAddress !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "disabled": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "state",
                  "name": "state",
                  "type": "SELECT_SEARCH",
                  "label": "State/Province",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "dependsOn": [
                    "country"
                  ],
                  "selectAll": "false",
                  "dataSource": {
                    "data": [
                      {
                        "label": "name",
                        "value": "id",
                        "description": ""
                      }
                    ],
                    "type": "API",
                    "method": "GET",
                    "endpoint": "/enterprise/enterprise/states",
                    "minChars": 0,
                    "dependsOn": [
                      "country"
                    ],
                    "bodyParams": {
                      "countryId": "${country}"
                    },
                    "debounceMs": 300,
                    "searchParam": "",
                    "responseMapping": {
                      "items": [
                        {
                          "stateId": 0,
                          "isActive": true,
                          "stateCode": "",
                          "stateName": ""
                        }
                      ],
                      "label": "stateName",
                      "value": "stateId",
                      "description": ""
                    }
                  },
                  "helperText": [],
                  "visibility": "true",
                  "allowCreate": "false",
                  "createLabel": "",
                  "description": "Select your state or province",
                  "editability": "",
                  "placeholder": "Select State",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A state is required to proceed."
                    }
                  ],
                  "defaultValue": "",
                  "displayFields": [
                    "label"
                  ],
                  "isSystemField": true,
                  "maxSelections": "1",
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressName !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].country !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].addressType !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].city !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].pin !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].registeredAddress !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "disabled": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "city",
                  "name": "city",
                  "type": "SELECT_SEARCH",
                  "label": "City",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "dependsOn": [
                    "state"
                  ],
                  "selectAll": "false",
                  "dataSource": {
                    "key": "City",
                    "data": [
                      {
                        "label": "name",
                        "value": "id",
                        "description": ""
                      }
                    ],
                    "type": "API",
                    "method": "GET",
                    "endpoint": "/enterprise/enterprise/cities",
                    "minChars": 0,
                    "dependsOn": [
                      "state"
                    ],
                    "bodyParams": {
                      "stateId": "${state}"
                    },
                    "debounceMs": 300,
                    "searchParam": "",
                    "responseMapping": {
                      "items": [
                        {
                          "cityId": 0,
                          "cityName": "",
                          "isActive": true
                        }
                      ],
                      "label": "cityName",
                      "value": "cityId",
                      "description": ""
                    }
                  },
                  "helperText": [],
                  "visibility": "true",
                  "allowCreate": "false",
                  "createLabel": "",
                  "description": "Select your city",
                  "editability": "",
                  "placeholder": "Select City",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A city is required to proceed."
                    }
                  ],
                  "defaultValue": "",
                  "displayFields": [
                    "label"
                  ],
                  "isSystemField": true,
                  "maxSelections": "1",
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressName !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].country !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].state !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].addressType !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].pin !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].registeredAddress !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "disabled": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "pin",
                  "name": "pin",
                  "step": "1",
                  "type": "TEXT",
                  "label": "PIN Code",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "disabled": "false",
                  "dependsOn": [],
                  "helperText": [
                    "Enter your 6-digit PIN code",
                    "Must start with a non-zero digit and contain only numbers",
                    "Example: 110001"
                  ],
                  "visibility": "true",
                  "description": "",
                  "editability": "",
                  "placeholder": "e.g., 10001",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A ZIP code is required to proceed."
                    },
                    {
                      "type": "pattern",
                      "value": "^[1-9][0-9]{5}$",
                      "message": "Please enter a valid ZIP code.(e.g., 110001)"
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressName !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].country !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].state !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].city !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].addressType !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].registeredAddress !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "registeredAddress",
                  "name": "registeredAddress",
                  "type": "TEXTAREA",
                  "label": "Registered Address",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "2",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "textarea-highlight",
                  "dependsOn": [],
                  "helperText": [
                    "Enter your complete registered address",
                    "Do not include double quotes (\") in the address",
                    "Example: 123 Main Street, Block A, New Delhi"
                  ],
                  "visibility": "true",
                  "description": "",
                  "editability": "",
                  "placeholder": "",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A registered address is required to proceed."
                    },
                    {
                      "type": "pattern",
                      "value": "^[^\"]*$",
                      "message": "Please enter a valid registered address."
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "primaryAddressSection.repeatablePrimaryAddressSection[0].addressName !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].country !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].state !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].city !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].pin !== '' || primaryAddressSection.repeatablePrimaryAddressSection[0].addressType !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "disabled": "",
                  "min": "",
                  "max": ""
                }
              ],
              "hidden": "false",
              "layout": {
                "columnCount": "4",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "maxItems": "",
              "minItems": "",
              "dependsOn": [],
              "helperText": [],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A primary address section is required to proceed."
                }
              ],
              "defaultItems": "",
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "itemLabelTemplate": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            }
          ],
          "layout": {
            "cssClass": "",
            "collapsible": "true",
            "columnCount": "4",
            "defaultCollapsed": "false"
          },
          "description": ""
        },
        {
          "id": "contactInfoSection",
          "order": "3",
          "title": "Contact Information",
          "fields": [
            {
              "id": "repeatableContactSection",
              "name": "repeatableContactSection",
              "type": "REPEATING_SECTION",
              "label": "Contact Information Section",
              "title": "Contact Information Section",
              "fields": [
                {
                  "id": "contactPersonName",
                  "max": "",
                  "min": "",
                  "name": "Contact Person Name",
                  "step": "",
                  "type": "TEXT",
                  "label": "Contact Person Name",
                  "value": "",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "options": [],
                  "cssClass": "",
                  "disabled": "",
                  "required": false,
                  "dependsOn": [],
                  "formatter": "",
                  "helperText": [
                    "Enter the full name of the contact person",
                    "Can include only letters and spaces",
                    "If a contact name is entered, selecting a Contact Type becomes required",
                    "Example: Arun Kumar"
                  ],
                  "visibility": "",
                  "description": "",
                  "editability": "",
                  "placeholder": "e.g., Arun Kumar",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A contact person name is required to proceed."
                    },
                    {
                      "type": "pattern",
                      "value": "^[A-Za-z ]+$",
                      "message": "Please enter a valid contact person name."
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "contactInfoSection.repeatableContactSection[0].phoneNumber !== '' || contactInfoSection.repeatableContactSection[0].emailAddress !== '' || contactInfoSection.repeatableContactSection[0].department !== '' || contactInfoSection.repeatableContactSection[0].contactType !== ''",
                  "inLineProcessId": "",
                  "readOnlyDisplay": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": []
                },
                {
                  "id": "phoneNumber",
                  "name": "Contact Number",
                  "type": "TEL",
                  "label": "Contact Number",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "disabled": "false",
                  "isVerify": "true",
                  "dependsOn": [],
                  "processId": "101",
                  "helperText": [
                    "Enter a valid 10-digit contact number",
                    "If a phone number is entered, selecting a Contact Type becomes required",
                    "Example: 6355575596"
                  ],
                  "visibility": "true",
                  "description": "",
                  "editability": "",
                  "placeholder": "e.g., 0000000000",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A contact number is required to proceed."
                    },
                    {
                      "type": "minLength",
                      "value": "10",
                      "message": "Contact number must be exactly 10 digits."
                    },
                    {
                      "type": "pattern",
                      "value": "^\\+?[1-9]\\d{1,14}$",
                      "message": "Please enter a valid contact number."
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "contactInfoSection.repeatableContactSection[0].contactPersonName !== '' || contactInfoSection.repeatableContactSection[0].emailAddress !== '' || contactInfoSection.repeatableContactSection[0].department !== '' || contactInfoSection.repeatableContactSection[0].contactType !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "emailAddress",
                  "name": "Email Address",
                  "step": "1",
                  "type": "EMAIL",
                  "label": "Email Address",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "disabled": "false",
                  "isVerify": "true",
                  "dependsOn": [],
                  "processId": "100",
                  "helperText": [
                    "Enter a valid email address",
                    "Must follow standard email format",
                    "If an email is entered, selecting a Contact Type becomes required",
                    "Example: arun.kumar@example.com"
                  ],
                  "visibility": "true",
                  "description": "",
                  "editability": "",
                  "placeholder": "e.g., abc.company@gmail.com",
                  "validations": [
                    {
                      "type": "required",
                      "value": "false",
                      "message": "An email address is required to proceed."
                    },
                    {
                      "type": "pattern",
                      "value": "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$",
                      "message": "Please enter a valid email address."
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "department",
                  "name": "Department",
                  "step": "1",
                  "type": "TEXT",
                  "label": "Department",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "cssClass": "",
                  "disabled": "false",
                  "dependsOn": [],
                  "helperText": [
                    "Enter a department name",
                    "Can include letters, numbers, commas, and hyphens only",
                    "Example: Accounts, Sales-2025"
                  ],
                  "visibility": "true",
                  "description": "",
                  "editability": "",
                  "placeholder": "e.g., Accounts",
                  "validations": [
                    {
                      "type": "required",
                      "value": "false",
                      "message": "A department is required to proceed."
                    },
                    {
                      "type": "pattern",
                      "value": "[a-zA-Z0-9,-]+",
                      "message": "Please enter a valid department."
                    }
                  ],
                  "defaultValue": "",
                  "isSystemField": true,
                  "validateOnlyIf": "",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "min": "",
                  "max": ""
                },
                {
                  "id": "contactType",
                  "name": "Contact Type",
                  "type": "SELECT",
                  "label": "Contact Type",
                  "value": "",
                  "hidden": "false",
                  "layout": {
                    "columnCount": "1",
                    "labelPosition": "top"
                  },
                  "formula": "",
                  "options": [],
                  "cssClass": "",
                  "disabled": false,
                  "required": false,
                  "dependsOn": [],
                  "selectAll": "",
                  "dataSource": {
                    "data": [
                      {
                        "label": "Primary",
                        "value": "Primary",
                        "description": ""
                      },
                      {
                        "label": "Other",
                        "value": "Other",
                        "description": ""
                      }
                    ],
                    "type": "STATIC",
                    "method": "",
                    "endpoint": "",
                    "minChars": 0,
                    "dependsOn": [],
                    "debounceMs": 0,
                    "searchParam": "",
                    "responseMapping": {
                      "items": [],
                      "label": "",
                      "value": "",
                      "description": ""
                    }
                  },
                  "helperText": [],
                  "visibility": "",
                  "allowCreate": "",
                  "createLabel": "",
                  "description": "",
                  "editability": "",
                  "placeholder": "Select Contact Type",
                  "validations": [
                    {
                      "type": "required",
                      "value": "true",
                      "message": "A contact type is required to proceed."
                    },
                    {
                      "type": "uniqueInRepeatingSection",
                      "value": "Primary",
                      "message": "Only one primary contact is permitted per customer."
                    }
                  ],
                  "defaultValue": "",
                  "displayFields": [],
                  "isSystemField": true,
                  "maxSelections": "",
                  "validateOnlyIf": "contactInfoSection.repeatableContactSection[0].contactPersonName !== '' || contactInfoSection.repeatableContactSection[0].phoneNumber !== '' || contactInfoSection.repeatableContactSection[0].emailAddress !== '' || contactInfoSection.repeatableContactSection[0].department !== ''",
                  "inLineProcessId": "",
                  "inLineProcessText": "",
                  "conditionalDisplay": "contactInfoSection.repeatableContactSection[0].contactPersonName !== '' || contactInfoSection.repeatableContactSection[0].phoneNumber !== '' || contactInfoSection.repeatableContactSection[0].emailAddress !== '' || contactInfoSection.repeatableContactSection[0].department !== ''",
                  "inlineProcessTrigger": "",
                  "modifiableAttributes": [],
                  "readOnlyDisplay": "",
                  "formatter": "",
                  "step": "",
                  "min": "",
                  "max": ""
                }
              ],
              "hidden": "false",
              "layout": {
                "columnCount": "4",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "maxItems": "",
              "minItems": "",
              "dependsOn": [],
              "helperText": [],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A contact information section is required to proceed."
                }
              ],
              "defaultItems": "",
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "itemLabelTemplate": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            }
          ],
          "layout": {
            "cssClass": "contact-info-section",
            "collapsible": "true",
            "columnCount": "4",
            "defaultCollapsed": "false"
          },
          "description": ""
        },
        {
          "id": "bankDetailSection",
          "order": "4",
          "title": "Bank Details",
          "fields": [
            {
              "id": "ifscCode",
              "name": "ifscCode",
              "step": "1",
              "type": "TEXT",
              "label": "IFSC Code",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "disabled": "false",
              "dependsOn": [],
              "helperText": [
                "Enter the IFSC code of the bank branch",
                "If IFSC code is entered, all other fields in this section become mandatory",
                "Example: SBIN0001234"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., SBI0226",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "An IFSC code is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Z]{4}0[A-Z0-9]{6}$",
                  "message": "Please enter a valid IFSC code.(e.g., SBIN0001234)"
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "bankDetailSection.bankName !== '' || bankDetailSection.micrNumber !== '' || bankDetailSection.accountNumber !== ''",
              "inLineProcessId": "1002",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "ON_CHANGE",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "min": "",
              "max": ""
            },
            {
              "id": "bankName",
              "name": "bankName",
              "step": "1",
              "type": "TEXT",
              "label": "Bank Name",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "disabled": "false",
              "dependsOn": [],
              "helperText": [
                "Enter the full name of the bank",
                "Can include letters, numbers, spaces, dots (.), ampersands (&), and hyphens (-) between words",
                "If bank name is entered, all other fields in this section become mandatory",
                "Example: ICICI BANK"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., ICICI BANK",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A bank name is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Za-z0-9]+([ .&-]?[A-Za-z0-9]+)*$",
                  "message": "Please enter a valid bank name."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "bankDetailSection.ifscCode !== '' || bankDetailSection.micrNumber !== '' || bankDetailSection.accountNumber !== ''",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "min": "",
              "max": ""
            },
            {
              "id": "micrNumber",
              "name": "micrNumber",
              "type": "TEXT",
              "label": "MICR Number",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "disabled": "false",
              "dependsOn": [],
              "helperText": [
                "Enter the 9-digit MICR code of the bank branch",
                "Must contain only numbers",
                "If micr number is entered, all other fields in this section become mandatory",
                "Example: 400229003"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., XXXYYYZZZ",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A MICR number is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^\\d{9}$",
                  "message": "Please enter a valid MICR number.(9 digits)"
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "bankDetailSection.ifscCode !== '' || bankDetailSection.bankName !== '' || bankDetailSection.accountNumber !== ''",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "step": "",
              "min": "",
              "max": ""
            },
            {
              "id": "accountNumber",
              "name": "accountNumber",
              "step": "1",
              "type": "TEXT",
              "label": "Account Number",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "disabled": "false",
              "dependsOn": [],
              "helperText": [
                "Enter the bank account number",
                "Must be between 9 and 18 digits",
                "If account number is entered, all other fields in this section become mandatory",
                "Example: 111222333444"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., 111222333444",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "An account number is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^[1-9][0-9]{8,17}$",
                  "message": "Please enter a valid account number.(9–18 digits, should not start with 0)"
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "bankDetailSection.ifscCode !== '' || bankDetailSection.bankName !== '' || bankDetailSection.micrNumber !== ''",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "min": "",
              "max": ""
            },
            {
              "id": "accountCategory",
              "name": "Account Category",
              "type": "SELECT",
              "label": "Account Category",
              "value": "",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "options": [],
              "cssClass": "",
              "disabled": false,
              "required": false,
              "dependsOn": [],
              "selectAll": "",
              "dataSource": {
                "data": [
                  {
                    "label": "Savings",
                    "value": "Savings",
                    "description": ""
                  },
                  {
                    "label": "Current",
                    "value": "Current",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "method": "",
                "endpoint": "",
                "minChars": 0,
                "dependsOn": [],
                "debounceMs": 0,
                "searchParam": "",
                "responseMapping": {
                  "items": [],
                  "label": "",
                  "value": "",
                  "description": ""
                }
              },
              "helperText": [
                "Select the type of bank account",
                "Example: Savings"
              ],
              "visibility": "",
              "allowCreate": "",
              "createLabel": "",
              "description": "",
              "editability": "",
              "placeholder": "Select Any Option",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A Account category is required to proceed."
                }
              ],
              "defaultValue": "",
              "displayFields": [],
              "isSystemField": false,
              "maxSelections": "",
              "validateOnlyIf": "bankDetailSection.ifscCode !== '' || bankDetailSection.bankName !== '' || bankDetailSection.micrNumber !== '' || bankDetailSection.accountNumber !== ''",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": []
            }
          ],
          "layout": {
            "cssClass": "education-info-section",
            "collapsible": "true",
            "columnCount": "4",
            "defaultCollapsed": "false"
          },
          "description": ""
        },
        {
          "id": "SalaryAndOtherInformationSection",
          "order": "5",
          "title": "Salary & Other information",
          "fields": [
            {
              "id": "basicSalary",
              "name": "Basic Salary",
              "step": "1",
              "type": "NUMBER",
              "label": "Basic Salary",
              "value": "",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "options": [],
              "cssClass": "",
              "disabled": "",
              "required": false,
              "dependsOn": [],
              "formatter": "",
              "helperText": [
                "Enter the basic salary in numbers only",
                "Do not include letters or special characters",
                "Maximum 9 digits allowed",
                "Example: 500000"
              ],
              "visibility": "",
              "description": "",
              "editability": "",
              "placeholder": "e.g. 111222333444",
              "validations": [
                {
                  "type": "pattern",
                  "value": "^[0-9\\s]+$",
                  "message": "Please enter a valid basic salary."
                },
                {
                  "type": "maxLength",
                  "value": "9",
                  "message": "Basic Salary cannot exceed 9 characters."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "min": "",
              "max": ""
            },
            {
              "id": "OtherSalaryOptionOne",
              "name": "Other Salary Option 1",
              "step": "1",
              "type": "TEXT",
              "label": "Other Salary Option 1",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "formatter": "(XXX) XXX-XXXX",
              "helperText": [
                "Enter the name or description of the salary option",
                "Can include letters, numbers, and spaces only",
                "Example: Performance Bonus"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "Enter Your Other Salary Option 1",
              "validations": [
                {
                  "type": "pattern",
                  "value": "^[A-Za-z0-9\\s]+$",
                  "message": "Please enter a valid salary option."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "disabled": "",
              "min": "",
              "max": ""
            }
          ],
          "layout": {
            "cssClass": "personal-info-section",
            "collapsible": "true",
            "columnCount": "4",
            "defaultCollapsed": "false"
          },
          "description": ""
        }
      ]
    }