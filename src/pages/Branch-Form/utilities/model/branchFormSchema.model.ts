export const branchFormSchema = 
{
  "layout": {
    "cssClass": "StaticForm",
    "columnCount": "1",
    "defaultLayout": "list",
    "layoutOptions": [
      {
        "type": "stepper",
        "steps": [
          {
            "id": "companyPrimaryInfoSection",
            "order": "1",
            "title": "Company Primary Information",
            "icon": "Company",
            "sectionId": [
              "companyPrimaryInfoSection",
              "locationDetailsSection"
            ],
            "description": ""
          },
          {
            "id": "primaryContactInformation",
            "order": "2",
            "title": "Primary Contact Information",
            "icon": "Address",
            "sectionId": [
              "contactInfoSection"
            ],
            "description": ""
          },
          {
            "id": "Documents",
            "order": "3",
            "title": "Documents",
            "icon": "Statutory",
            "sectionId": [
              "documentsSection"
            ],
            "description": ""
          },
          {
            "id": "bankDetails",
            "title": "Bank Details",
            "icon": "Bank",
            "description": "",
            "order": "4",
            "sectionId": [
              "bankDetailSection"
            ]
          }
        ]
      },
      {
        "type": "list",
        "steps": [
          {
            "id": "companyPrimaryInfoSection",
            "order": "1",
            "title": "Company Primary Information",
            "icon": "Company",
            "sectionId": [
              "companyPrimaryInfoSection"
            ],
            "description": ""
          },
          {
            "id": "Location Details",
            "order": "2",
            "title": "Location Details",
            "icon": "Address",
            "sectionId": [
              "locationDetailsSection"
            ],
            "description": ""
          },
          {
            "id": "primaryContactInformation",
            "order": "3",
            "title": "Primary Contact Information",
            "icon": "Contact",
            "sectionId": [
              "contactInfoSection"
            ],
            "description": ""
          },
          {
            "id": "Documents",
            "order": "4",
            "title": "Documents",
            "icon": "Statutory",
            "sectionId": [
              "documentsSection"
            ],
            "description": ""
          },
          {
            "id": "bankDetails",
            "title": "Bank Details",
            "icon": "Bank",
            "description": "",
            "order": "5",
            "sectionId": [
              "bankDetailSection"
            ]
          }
        ]
      }
    ]
  },
  "sections": [
    {
      "id": "companyPrimaryInfoSection",
      "order": "1",
      "title": "Company Primary Information",
      "fields": [
        {
          "id": "branchCode",
          "max": "",
          "min": "",
          "name": "Branch Code",
          "step": "1",
          "type": "TEXT",
          "label": "Branch Code",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "full-width",
          "disabled": "",
          "dependsOn": [

          ],
          "formatter": "(XXX) XXX-XXXX",
          "helperText": [
            "Enter the unique code assigned to the branch",
            "Can include letters, numbers, commas, spaces, underscores (_), full stop and hyphens only",
            "Example: BR-001"
          ],
          "visibility": "true",
          "description": "",
          "editability": "isDraftForApprovedRecord === false",
          "placeholder": "Enter branch code",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A branch code is required to proceed."
            },
            {
              "type": "pattern",
              "value": "^[a-zA-Z0-9.,_\\-\\s]+$",
              "message": "Please enter a valid branch code."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "branchTitle",
          "max": "",
          "min": "",
          "name": "branchTitle",
          "step": "1",
          "type": "TEXT",
          "label": "Branch Title",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "full-width",
          "disabled": "",
          "dependsOn": [

          ],
          "formatter": "(XXX) XXX-XXXX",
          "helperText": [
            "Enter the full name of the branch",
            "Can include letters, numbers, commas, spaces, full stop and hyphens only",
            "Example: BR-001"
          ],
          "visibility": "true",
          "description": "",
          "editability": "",
          "placeholder": "Enter Branch Title",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A branch title is required to proceed."
            },
            {
              "type": "pattern",
              "value": "^[a-zA-Z0-9.,\\-\\s]+$",
              "message": "Please enter a valid branch title."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "branchType",
          "max": "",
          "min": "",
          "name": "branchType",
          "step": "",
          "type": "SELECT",
          "label": "Branch Type",
          "value": "",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "options": [

          ],
          "cssClass": "",
          "disabled": false,
          "required": false,
          "dependsOn": [

          ],
          "selectAll": "",
          "dataSource": {
            "data": [
              {
                "label": "Company Owned",
                "value": "Company Owned",
                "description": ""
              },
              {
                "label": "Franchise",
                "value": "Franchise",
                "description": ""
              }
            ],
            "type": "STATIC",
            "method": "",
            "endpoint": "",
            "minChars": 0,
            "dependsOn": [

            ],
            "debounceMs": 0,
            "searchParam": "",
            "responseMapping": {
              "items": [

              ],
              "label": "",
              "value": "",
              "description": ""
            }
          },
          "helperText": [

          ],
          "visibility": "",
          "allowCreate": "",
          "createLabel": "",
          "description": "",
          "editability": "",
          "placeholder": "Select Branch Type",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A branch type is required to proceed."
            }
          ],
          "defaultValue": "Company Owned",
          "displayFields": [

          ],
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "branchCategory",
          "max": "",
          "min": "",
          "name": "branchCategory",
          "step": "",
          "type": "SELECT",
          "label": "Branch Category",
          "value": "",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "options": [

          ],
          "cssClass": "",
          "disabled": false,
          "required": false,
          "dependsOn": [

          ],
          "selectAll": "",
          "dataSource": {
            "data": [
              {
                "label": "Head Office",
                "value": "Head Office",
                "description": ""
              },
              {
                "label": "State Head Office",
                "value": "State Head Office",
                "description": ""
              },
              {
                "label": "Regional Office",
                "value": "Regional Office",
                "description": ""
              },
              {
                "label": "State Branch",
                "value": "State Branch",
                "description": ""
              },
              {
                "label": "Factory",
                "value": "Factory",
                "description": ""
              },
              {
                "label": "Warhouse",
                "value": "Warhouse",
                "description": ""
              },
              {
                "label": "Store",
                "value": "Store",
                "description": ""
              }
            ],
            "type": "STATIC",
            "method": "",
            "endpoint": "",
            "minChars": 0,
            "dependsOn": [

            ],
            "debounceMs": 0,
            "searchParam": "",
            "responseMapping": {
              "items": [

              ],
              "label": "",
              "value": "",
              "description": ""
            }
          },
          "helperText": [
            "Select the appropriate category for the branch",
            "Example: Regional Office"
          ],
          "visibility": "",
          "allowCreate": "",
          "createLabel": "",
          "description": "",
          "editability": "",
          "placeholder": "Select Branch Category",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A branch category is required to proceed."
            }
          ],
          "defaultValue": "",
          "displayFields": [

          ],
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "gstRegistrationType",
          "max": "",
          "min": "",
          "name": "GST Registration Type",
          "step": "",
          "type": "SELECT",
          "label": "GST Registration Type",
          "value": "",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "options": [

          ],
          "cssClass": "",
          "disabled": false,
          "required": false,
          "dependsOn": [

          ],
          "formatter": "",
          "selectAll": "",
          "dataSource": {
            "data": [
              {
                "label": "Regular",
                "value": "Regular",
                "description": ""
              },
              {
                "label": "Composition",
                "value": "Composition",
                "description": ""
              },
              {
                "label": "Regular SEZ",
                "value": "Regular SEZ",
                "description": ""
              },
              {
                "label": "Unregistered",
                "value": "Unregistered",
                "description": ""
              }
            ],
            "type": "STATIC",
            "method": "",
            "endpoint": "",
            "minChars": 0,
            "dependsOn": [

            ],
            "debounceMs": 0,
            "searchParam": "",
            "responseMapping": {
              "items": [

              ],
              "label": "",
              "value": "",
              "description": ""
            }
          },
          "helperText": [
            "Select the type of GST registration",
            "GST Registration Type is locked after submission and cannot be modified",
            "GST Registration Type can only be edited in 'draft' or 'looking for more' status"
          ],
          "visibility": "",
          "allowCreate": "",
          "createLabel": "",
          "description": "",
          "editability": "isDraftForApprovedRecord === false",
          "placeholder": "Select Registration Type",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A registration type is required to proceed."
            }
          ],
          "defaultValue": "Regular",
          "displayFields": [

          ],
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "gstNumber",
          "max": "99999",
          "min": "10000",
          "name": "gstNumber",
          "step": "1",
          "type": "TEXT",
          "label": "GST Number",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "false",
          "dependsOn": [

          ],
          "formatter": "",
          "helperText": [
            "Enter the GST number",
            "Must be exactly 15 characters",
            "Can include letters and numbers only",
            "GST number is locked after submission and cannot be modified",
            "GST number can only be edited in 'draft' or 'looking for more' status",
            "Example: 24EYVAR0823B7Z8"
          ],
          "visibility": "true",
          "description": "",
          "editability": "isDraftForApprovedRecord === false",
          "placeholder": "e.g., 24EYVAR0823B7Z8",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A GST number is required to proceed."
            },
            {
              "type": "maxLength",
              "value": "15",
              "message": "GST number cannot exceed 15 characters."
            },
            {
              "type": "pattern",
              "value": "^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$",
              "message": "Please enter a valid GST number.(e.g., 24ABCDE1234F1Z5)"
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "validateOnlyIf": "companyPrimaryInfoSection.gstRegistrationType === 'Regular' || companyPrimaryInfoSection.gstRegistrationType === 'Composition'",
          "inLineProcessId": "1001",
          "readOnlyDisplay": "text",
          "inLineProcessText": "",
          "conditionalDisplay": "companyPrimaryInfoSection.gstRegistrationType === 'Regular' || companyPrimaryInfoSection.gstRegistrationType === 'Composition'",
          "inlineProcessTrigger": "ON_CHANGE",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "panNumber",
          "max": "",
          "min": "",
          "name": "panNumber",
          "step": "",
          "type": "TEXT",
          "label": "PAN Number",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "(companyPrimaryInfoSection.gstNumber && companyPrimaryInfoSection.gstNumber.length === 15) ? companyPrimaryInfoSection.gstNumber.substring(2, 12) : ''",
          "cssClass": "full-width",
          "disabled": "",
          "dependsOn": [
            "gstNumber"
          ],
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
          "validateOnlyIf": "companyPrimaryInfoSection.gstRegistrationType === 'Regular' || companyPrimaryInfoSection.gstRegistrationType === 'Composition' && companyPrimaryInfoSection.gstNumber !== ''",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "establishmentDate",
          "max": "",
          "min": "",
          "name": "establishmentDate",
          "step": "",
          "type": "DATE",
          "label": "Establishment Date",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "full-width",
          "disabled": "",
          "dependsOn": [

          ],
          "formatter": "DD/MM/YYYY",
          "helperText": [
            "You can’t select a future date. Please choose a valid past or current date."
          ],
          "visibility": "true",
          "description": "",
          "editability": "",
          "placeholder": "e.g., DD/MM/YYYY",
          "validations": [

          ],
          "defaultValue": "",
          "isSystemField": true,
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "createLedger",
          "name": "Create Ledger",
          "type": "SELECT",
          "label": "Create Ledger",
          "value": "",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "options": [

          ],
          "cssClass": "",
          "disabled": false,
          "required": false,
          "dependsOn": [

          ],
          "selectAll": "",
          "dataSource": {
            "data": [
              {
                "label": "Yes",
                "value": "yes",
                "description": ""
              },
              {
                "label": "No",
                "value": "no",
                "description": ""
              }
            ],
            "type": "STATIC",
            "method": "",
            "endpoint": "",
            "minChars": 0,
            "dependsOn": [

            ],
            "debounceMs": 0,
            "searchParam": "",
            "responseMapping": {
              "items": [

              ],
              "label": "",
              "value": "",
              "description": ""
            }
          },
          "helperText": [

          ],
          "visibility": "",
          "allowCreate": "",
          "createLabel": "",
          "description": "",
          "editability": "",
          "placeholder": "Select any option",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A Create ledger is required to proceed."
            }
          ],
          "defaultValue": "no",
          "displayFields": [

          ],
          "isSystemField": false,
          "maxSelections": "",
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "openingBalance",
          "max": "",
          "min": "",
          "name": "OpeningBalance",
          "step": "",
          "type": "NUMBER",
          "label": "Opening Balance",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
          "dependsOn": [

          ],
          "formatter": "",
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
          "validateOnlyIf": "companyPrimaryInfoSection.openingBalanceType !== ''",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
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
          "options": [

          ],
          "cssClass": "",
          "disabled": false,
          "required": false,
          "dependsOn": [

          ],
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
            "dependsOn": [

            ],
            "debounceMs": 0,
            "searchParam": "",
            "responseMapping": {
              "items": [

              ],
              "label": "",
              "value": "",
              "description": ""
            }
          },
          "helperText": [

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
              "message": "A Opening balance type is required to proceed."
            }
          ],
          "defaultValue": "DEBIT",
          "displayFields": [

          ],
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "companyPrimaryInfoSection.openingBalance !== ''",
          "inLineProcessId": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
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
      "id": "locationDetailsSection",
      "order": "2",
      "title": "Location Details",
      "fields": [
        {
          "id": "country",
          "max": "",
          "min": "",
          "name": "country",
          "step": "",
          "type": "SELECT_SEARCH",
          "label": "Country",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
          "dependsOn": [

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
            "endpoint": "/enterprise/enterprise/countries",
            "minChars": 0,
            "bodyParams": {

            },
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
          "helperText": [

          ],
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
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "state",
          "max": "",
          "min": "",
          "name": "state",
          "step": "",
          "type": "SELECT_SEARCH",
          "label": "State/Province",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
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
          "helperText": [

          ],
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
              "message": "A state/province is required to proceed."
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
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "city",
          "max": "",
          "min": "",
          "name": "city",
          "step": "",
          "type": "SELECT_SEARCH",
          "label": "City",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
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
          "helperText": [

          ],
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
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "pin",
          "max": "",
          "min": "",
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
          "dependsOn": [

          ],
          "helperText": [
            "Enter your 6-digit PIN code",
            "Must start with a non-zero digit and contain only numbers",
            "Example: 110001"
          ],
          "visibility": "true",
          "description": "",
          "editability": "",
          "placeholder": "e.g., 100010",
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
          "maxSelections": "",
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "registeredAddress",
          "max": "",
          "min": "",
          "name": "registeredAddress",
          "step": "",
          "type": "TEXTAREA",
          "label": "Registered Address",
          "hidden": "false",
          "layout": {
            "columnCount": "2",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "textarea-highlight",
          "disabled": "",
          "dependsOn": [

          ],
          "helperText": [
            "Enter your complete registered address",
            "Do not include double quotes (\") in the address",
            "Example: 123 Main Street, Block A, New Delhi"
          ],
          "visibility": "true",
          "description": "",
          "editability": "",
          "placeholder": "Enter Registered Address",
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
            },
            {
              "type": "maxLength",
              "value": "500",
              "message": "Address cannot be longer than 500 characters."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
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
      "id": "contactInfoSection",
      "type": "",
      "order": "3",
      "title": "Contact Information",
      "fields": [
        {
          "id": "contactPersonName",
          "max": "",
          "min": "",
          "name": "Contact Person Name",
          "step": "",
          "type": "TEXT",
          "label": "Contact Person Name",
          "hidden": "false",
          "layout": {
            "columnCount": "1",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
          "required": false,
          "dependsOn": [

          ],
          "formatter": "",
          "helperText": [
            "Enter the full name of the contact person",
            "Can include only letters and spaces",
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
              "value": "^[A-Za-z0-9\\s]+$",
              "message": "Please enter a valid contact person name."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "phoneNumber",
          "max": "",
          "min": "",
          "name": "Contact Number",
          "step": "",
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
          "dependsOn": [

          ],
          "processId": "101",
          "helperText": [
            "Enter a valid 10-digit mobile number",
            "Number must start with digits 6, 7, 8, or 9",
            "Only numbers are allowed, no spaces or special characters",
            "Example: 9876543210"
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
              "type": "maxLength",
              "value": "10",
              "message": "Mobile number must be exactly 10 digits."
            },
            {
              "type": "pattern",
              "value": "^[6-9]\\d{9}$",
              "message": "Please enter a valid contact number."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "validateOnlyIf": "",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "emailAddress",
          "max": "",
          "min": "",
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
          "dependsOn": [

          ],
          "processId": "100",
          "helperText": [
            "Enter a valid email address",
            "Must follow standard email format",
            "Example: arun.kumar@example.com"
          ],
          "visibility": "true",
          "description": "",
          "editability": "",
          "placeholder": "e.g., abc.company@gmail.com",
          "validations": [
            {
              "type": "required",
              "value": "true",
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
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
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
      "id": "documentsSection",
      "order": "4",
      "title": "Documents",
      "fields": [
        {
          "id": "gstCertificate",
          "max": "",
          "min": "",
          "name": "gstCertificate",
          "step": "",
          "type": "FILE",
          "label": "GST Certificate",
          "hidden": "false",
          "layout": {
            "columnCount": "4",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
          "dependsOn": [

          ],
          "helperText": [
            "Upload a GST certificate",
            "Accepted file formats: PNG, JPG, JPEG, or PDF",
            "Maximum file size allowed is 5 MB",
            "Only one file can be uploaded",
            "Example: GST_Certificate.pdf"
          ],
          "visibility": "true",
          "description": "Upload or select a professional profile photo",
          "editability": "",
          "placeholder": "GST Certificate (Upload)",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A GST certificate is required to proceed."
            },
            {
              "type": "fileSize",
              "value": "5242880",
              "message": "File size must be 5 MB or smaller. Please choose a smaller file to upload."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "companyPrimaryInfoSection.gstNumber !== ''",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "allowedFileTypes": [
            ".png",
            ".jpg",
            ".jpeg",
            ".pdf"
          ],
          "maxNumberOfFiles": 1,
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "panCardImage",
          "max": "",
          "min": "",
          "name": "panCardImage",
          "step": "",
          "type": "FILE",
          "label": "PAN Card",
          "hidden": "false",
          "layout": {
            "columnCount": "4",
            "labelPosition": "top"
          },
          "formula": "",
          "cssClass": "",
          "disabled": "",
          "dependsOn": [

          ],
          "helperText": [
            "Upload a PAN card",
            "Accepted file formats: PNG, JPG, JPEG, or PDF",
            "Maximum file size allowed is 5 MB",
            "Example: PAN_Card.pdf"
          ],
          "visibility": "true",
          "description": "Upload or select a panCard photo",
          "editability": "",
          "placeholder": "PAN Card (Upload)",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A PAN card is required to proceed."
            },
            {
              "type": "fileSize",
              "value": "5242880",
              "message": "File size must be 5 MB or smaller. Please choose a smaller file to upload."
            }
          ],
          "defaultValue": "",
          "isSystemField": true,
          "maxSelections": "",
          "validateOnlyIf": "companyPrimaryInfoSection.panNumber !== ''",
          "inLineProcessId": "",
          "readOnlyDisplay": "",
          "allowedFileTypes": [
            ".png",
            ".jpg",
            ".jpeg",
            ".pdf"
          ],
          "maxNumberOfFiles": 1,
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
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
      "id": "bankDetailSection",
      "order": "5",
      "title": "Bank Details",
      "fields": [
        {
          "id": "ifscCode",
          "max": "",
          "min": "",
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
          "dependsOn": [

          ],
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
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "ON_CHANGE",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "bankName",
          "max": "",
          "min": "",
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
          "dependsOn": [

          ],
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
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "micrNumber",
          "max": "",
          "min": "",
          "name": "micrNumber",
          "step": "",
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
          "dependsOn": [

          ],
          "helperText": [
            "Enter the 9-digit MICR code of the bank branch",
            "Must contain only numbers",
            "If MICR number is entered, all other fields in this section become mandatory",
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
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        },
        {
          "id": "accountNumber",
          "max": "",
          "min": "",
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
          "dependsOn": [

          ],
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
          "readOnlyDisplay": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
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
          "options": [

          ],
          "cssClass": "",
          "disabled": false,
          "required": false,
          "dependsOn": [

          ],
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
            "dependsOn": [

            ],
            "debounceMs": 0,
            "searchParam": "",
            "responseMapping": {
              "items": [

              ],
              "label": "",
              "value": "",
              "description": ""
            }
          },
          "helperText": [
            "Select an account category",
            "If account category is selected then all other fields in this section become mandatory",
            "Example: Savings"
          ],
          "visibility": "",
          "allowCreate": "",
          "createLabel": "",
          "description": "",
          "editability": "",
          "placeholder": "Select any option",
          "validations": [
            {
              "type": "required",
              "value": "true",
              "message": "A Account category is required to proceed."
            }
          ],
          "defaultValue": "",
          "displayFields": [

          ],
          "isSystemField": false,
          "maxSelections": "",
          "validateOnlyIf": "bankDetailSection.ifscCode !== '' || bankDetailSection.bankName !== '' || bankDetailSection.micrNumber !== '' || bankDetailSection.accountNumber !== ''",
          "inLineProcessId": "",
          "inLineProcessText": "",
          "conditionalDisplay": "",
          "inlineProcessTrigger": "",
          "modifiableAttributes": [

          ]
        }
      ],
      "layout": {
        "cssClass": "education-info-section",
        "collapsible": "true",
        "columnCount": "4",
        "defaultCollapsed": "false"
      },
      "description": ""
    }
  ],
  "formTitle": "New Branch Form",
  "formDescription": "Use this form to onboard a new branch into the ERP system.",
  "submitButtonText": "Submit Application"
}
