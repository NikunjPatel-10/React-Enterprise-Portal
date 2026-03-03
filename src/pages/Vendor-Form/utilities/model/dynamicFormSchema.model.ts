export const newVendorSchema =
    {
      "formTitle": "New Vendor Form",
      "formDescription": "Use this form to onboard a new vendor into the ERP system.",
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
                "id": "companyInfo",
                "order": "1",
                "title": "Company Information",
                "icon": "Company",
                "sectionId": [
                  "companyInfoSection",
                  "primaryAddressSection"
                ],
                "description": ""
              },
              {
                "id": "contactInfo",
                "order": "2",
                "title": "Contact Information",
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
                "id": "otherStatutoryDeatilsInfo",
                "order": "4",
                "title": "Other Statutory Details",
                "icon": "Statutory",
                "sectionId": [
                  "otherStatutoryDetailsSection"
                ],
                "description": ""
              },
              {
                "id": "creditCommissionAndPriceList",
                "order": "5",
                "title": "Credit , Commissions & Price list",
                "icon": "CreditCommissionAndPrice",
                "sectionId": [
                  "creditCommissionAndPriceListSection"
                ],
                "description": ""
              }
            ]
          },
          {
            "type": "list",
            "steps": [
              {
                "id": "companyInfo",
                "order": "1",
                "title": "Company Information",
                "icon": "Company",
                "sectionId": [
                  "companyInfoSection"
                ],
                "description": ""
              },
              {
                "id": "primaryaddressInfo",
                "order": "2",
                "title": "Primary Address Information",
                "icon": "Address",
                "sectionId": [
                  "primaryAddressSection"
                ],
                "description": ""
              },
              {
                "id": "contactInfo",
                "order": "3",
                "title": "Contact Information",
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
                "id": "otherStatutoryDeatilsInfo",
                "order": "5",
                "title": "Other Statutory Details",
                "icon": "Statutory",
                "sectionId": [
                  "otherStatutoryDetailsSection"
                ],
                "description": ""
              },
              {
                "id": "creditCommissionAndPriceList",
                "order": "6",
                "title": "Credit , Commissions & Price list",
                "icon": "CreditCommissionAndPrice",
                "sectionId": [
                  "creditCommissionAndPriceListSection"
                ],
                "description": ""
              }
            ]
          }
        ]
      },
      "sections": [
        {
          "id": "companyInfoSection",
          "order": "1",
          "title": "Company Information",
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
                  "value": "false",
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
              "id": "gstRegistrationType",
              "name": "GST Registration Type",
              "type": "SELECT",
              "label": "GST Registration Type",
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
              "displayFields": [],
              "isSystemField": true,
              "maxSelections": "",
              "validateOnlyIf": "",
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
              "dependsOn": [],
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
              "validateOnlyIf": "companyInfoSection.gstRegistrationType === 'Regular' || companyInfoSection.gstRegistrationType === 'Composition'",
              "inLineProcessId": "1001",
              "readOnlyDisplay": "text",
              "inLineProcessText": "",
              "conditionalDisplay": "companyInfoSection.gstRegistrationType === 'Regular' || companyInfoSection.gstRegistrationType === 'Composition'",
              "inlineProcessTrigger": "ON_CHANGE",
              "modifiableAttributes": []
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
              "formula": "companyInfoSection.gstNumber && companyInfoSection.gstNumber.length === 15 ? companyInfoSection.gstNumber.substring(2, 12) : ''",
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
              "validateOnlyIf": "companyInfoSection.gstRegistrationType === 'Regular' || companyInfoSection.gstRegistrationType === 'Composition' && companyInfoSection.gstNumber !== ''",
              "inLineProcessId": "",
              "readOnlyDisplay": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": []
            },
            {
              "id": "msmeNumber",
              "name": "msmeNumber",
              "type": "TEXT",
              "label": "MSME Number",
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
                "Enter a valid MSME number in the correct format",
                "Must be between 2 and 100 characters",
                "Example: Udyam-IN-MH-2020-0001234"
              ],
              "visibility": "true",
              "description": "Enter your full legal name as shown on government ID",
              "editability": "",
              "placeholder": "e.g., Udyam-IN-MH-2020-0001234",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A MSME number is required to proceed."
                },
                {
                  "type": "minLength",
                  "value": "2",
                  "message": "MSME number must be at least 2 characters."
                },
                {
                  "type": "maxLength",
                  "value": "100",
                  "message": "MSME number cannot exceed 100 characters."
                },
                {
                  "type": "pattern",
                  "value": "^Udyam-IN-[A-Z]{2}-\\d{4}-\\d{7}$",
                  "message": "Please enter a valid MSME number."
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
              "id": "legalName",
              "name": "legalName",
              "type": "TEXT",
              "label": "Legal Name",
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
                "Enter your full legal name as on government ID",
                "Can include only letters and spaces (2–100 characters)",
                "Example: John Doe"
              ],
              "visibility": "true",
              "description": "Enter your full legal name as shown on government ID",
              "editability": "isDraftForApprovedRecord === false",
              "placeholder": "e.g., John Doe",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A legal name is required to proceed."
                },
                {
                  "type": "minLength",
                  "value": "2",
                  "message": "Legal name must be at least 2 characters."
                },
                {
                  "type": "maxLength",
                  "value": "100",
                  "message": "Legal name cannot exceed 100 characters."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Za-z ]+$",
                  "message": "Please enter a valid legal name."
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
              "id": "parentGroup",
              "name": "parentGroup",
              "type": "SELECT",
              "label": "Parent Group",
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
                    "label": "Creditor for Goods",
                    "value": "Creditor for Goods",
                    "description": ""
                  },
                  {
                    "label": "Creditor for Expense",
                    "value": "Creditor for Expense",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "dependsOn": []
              },
              "helperText": [
                "Select the appropriate parent group for the account",
                "You can choose only one option from the list",
                "Example: Creditor for Goods"
              ],
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "",
              "description": "",
              "editability": "",
              "placeholder": "Parent Group",
              "validations": [],
              "defaultValue": "Creditor for Goods",
              "displayFields": [],
              "maxSelections": "",
              "conditionalDisplay": "",
              "isSystemField": true,
              "validateOnlyIf": "",
              "inLineProcessId": "",
              "inLineProcessText": "",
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
              "id": "businessNature",
              "name": "businessNature",
              "type": "TEXT",
              "label": "Business Nature",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Enter your business nature (2–100 characters)",
                "Allowed: letters, numbers, spaces, and . , ' & -",
                "Example: Manufacturing, Trading & Export"
              ],
              "visibility": "true",
              "description": "Enter your Business Nature",
              "editability": "",
              "placeholder": "e.g., Manufacturing",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A business nature is required to proceed."
                },
                {
                  "type": "minLength",
                  "value": "2",
                  "message": "Business nature must be at least 2 characters."
                },
                {
                  "type": "maxLength",
                  "value": "100",
                  "message": "Business nature cannot exceed 100 characters."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Za-z0-9 .,\\'&-]+$",
                  "message": "Please enter a valid business nature."
                },
                {
                  "type": "customValidator",
                  "value": "",
                  "message": ""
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
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "websiteUrl",
              "name": "websiteUrl",
              "type": "URL",
              "label": "Website URL",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Enter a valid website or portfolio link",
                "Include http:// or https:// at the beginning",
                "Example: https://example.com"
              ],
              "visibility": "true",
              "description": "Enter your website or portfolio URL",
              "editability": "",
              "placeholder": "https://example.com",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A website URL is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^(https?:\\/\\/)?([\\da-z.-]+)\\.([a-z.]{2,6})[/\\w .-]*\\/?$",
                  "message": "Please enter a valid website URL."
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
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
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
              "validateOnlyIf": "companyInfoSection.openingBalanceType !== ''",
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
              "validateOnlyIf": "companyInfoSection.openingBalance !== ''",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "",
              "inlineProcessTrigger": "",
              "modifiableAttributes": []
            },
            {
              "id": "businessDescription",
              "name": "businessDescription",
              "type": "TEXTAREA",
              "label": "Business Description",
              "hidden": "false",
              "layout": {
                "columnCount": "4",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "textarea-highlight",
              "dependsOn": [],
              "helperText": [
                "Provide a brief description of your business",
                "Allowed characters: letters, numbers, spaces, and . , ' & -",
                "Example: Manufacturing and export of textiles"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "Enter Business Description",
              "validations": [
                {
                  "type": "pattern",
                  "value": "^[A-Za-z0-9\\s.,'&-]+$",
                  "message": "Please enter a valid business description."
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
              "step": "",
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
                  "isSystemField": false,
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
          "id": "otherStatutoryDetailsSection",
          "order": "5",
          "title": "Other Statutory Details",
          "fields": [
            {
              "id": "tdsApplicable",
              "name": "tdsApplicable",
              "type": "SELECT",
              "label": "TDS Applicable",
              "layout": {
                "alignment": "vertical",
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "companyInfoSection.panNumber === '' ? 'no' :'yes'",
              "dependsOn": [
                "panNumber"
              ],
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
              "options": [],
              "cssClass": "",
              "helperText": [
                "Select whether TDS is applicable",
                "Not applicable if PAN number is not provided",
                "Example: Yes"
              ],
              "visibility": "true",
              "description": "Not applicable when PAN number is not available",
              "editability": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A TDS applicable is required to proceed."
                }
              ],
              "defaultValue": "no",
              "isSystemField": true,
              "validateOnlyIf": "",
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
              "id": "tdsDeducteeType",
              "name": "tdsDeducteeType",
              "type": "SELECT",
              "label": "TDS Deductee Type",
              "hidden": false,
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "companyInfoSection.panNumber && companyInfoSection.panNumber.length >= 4 ? (companyInfoSection.panNumber.charAt(3) === 'P' ? 'Person' : companyInfoSection.panNumber.charAt(3) === 'C' ? 'Company' : companyInfoSection.panNumber.charAt(3) === 'H' ? 'HUF(Hindu Undivided Family)' : companyInfoSection.panNumber.charAt(3) === 'F' ? 'Company' : companyInfoSection.panNumber.charAt(3) === 'A' ? 'Association of Persons(AOP)' : companyInfoSection.panNumber.charAt(3) === 'T' ? 'AOP(Trust)' : companyInfoSection.panNumber.charAt(3) === 'B' ? 'Body of Individuals(BOI)' : companyInfoSection.panNumber.charAt(3) === 'L' ? 'Local Authority' : companyInfoSection.panNumber.charAt(3) === 'J' ? 'Artificial Juridical Person' : companyInfoSection.panNumber.charAt(3) === 'G' ? 'Govt' : '') : ''",
              "cssClass": "",
              "dependsOn": [
                "panNumber"
              ],
              "selectAll": "false",
              "dataSource": {
                "data": [
                  {
                    "label": "Company",
                    "value": "Company",
                    "description": ""
                  },
                  {
                    "label": "Person",
                    "value": "Person",
                    "description": ""
                  },
                  {
                    "label": "HUF(Hindu Undivided Family)",
                    "value": "HUF(Hindu Undivided Family)",
                    "description": ""
                  },
                  {
                    "label": "Association of Persons(AOP)",
                    "value": "Association of Persons(AOP)",
                    "description": ""
                  },
                  {
                    "label": "AOP(Trust)",
                    "value": "AOP(Trust)",
                    "description": ""
                  },
                  {
                    "label": "Body of Individuals(BOI)",
                    "value": "Body of Individuals(BOI)",
                    "description": ""
                  },
                  {
                    "label": "Local Authority",
                    "value": "Local Authority",
                    "description": ""
                  },
                  {
                    "label": "Artificial Juridical Person",
                    "value": "Artificial Juridical Person",
                    "description": ""
                  },
                  {
                    "label": "Govt",
                    "value": "Govt",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "method": "GET",
                "endpoint": "",
                "minChars": 0,
                "dependsOn": [
                  "country"
                ],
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
                "Options are based on the PAN number provided",
                "This field cannot be changed manually"
              ],
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "Add other degree type",
              "description": "",
              "editability": "companyInfoSection.panNumber === ''",
              "placeholder": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A TDS deductee type is required to proceed."
                }
              ],
              "defaultValue": "Company",
              "displayFields": [
                "label",
                "description"
              ],
              "isSystemField": true,
              "maxSelections": "1",
              "validateOnlyIf": "otherStatutoryDetailsSection.tdsApplicable === 'yes'",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "otherStatutoryDetailsSection.tdsApplicable === 'yes'",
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
              "id": "ignoreTdsExemptionLimitForTdsDeduction",
              "name": "ignoreTdsExemptionLimitForTdsDeduction",
              "type": "SELECT",
              "label": "Ignore TDS Exemption Limit For TDS Deduction",
              "layout": {
                "alignment": "vertical",
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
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
              "options": [],
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Select whether to ignore the TDS exemption limit for TDS deduction",
                "Required only if TDS is applicable"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "An ignore TDS exemption limit for TDS deduction is required to proceed."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "otherStatutoryDetailsSection.tdsApplicable === 'yes'",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "otherStatutoryDetailsSection.tdsApplicable === 'yes'",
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
              "id": "tcsApplicable",
              "name": "tcsApplicable",
              "type": "SELECT",
              "label": "TCS Applicable",
              "layout": {
                "alignment": "vertical",
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "companyInfoSection.panNumber === '' ? 'no' :'yes'",
              "dependsOn": [
                "panNumber"
              ],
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
              "options": [],
              "cssClass": "",
              "helperText": [
                "Select whether TCS is applicable",
                "Not applicable if PAN number is not provided",
                "Example: Yes"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A TCS applicable is required to proceed."
                }
              ],
              "defaultValue": "no",
              "isSystemField": true,
              "validateOnlyIf": "",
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
              "id": "deducteeType",
              "name": "deducteeType",
              "type": "SELECT",
              "label": "Deductee Type",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "companyInfoSection.panNumber && companyInfoSection.panNumber.length >= 4 ? (companyInfoSection.panNumber.charAt(3) === 'P' ? 'Person' : companyInfoSection.panNumber.charAt(3) === 'C' ? 'Company' : companyInfoSection.panNumber.charAt(3) === 'H' ? 'HUF(Hindu Undivided Family)' : companyInfoSection.panNumber.charAt(3) === 'F' ? 'Company' : companyInfoSection.panNumber.charAt(3) === 'A' ? 'Association of Persons(AOP)' : companyInfoSection.panNumber.charAt(3) === 'T' ? 'AOP(Trust)' : companyInfoSection.panNumber.charAt(3) === 'B' ? 'Body of Individuals(BOI)' : companyInfoSection.panNumber.charAt(3) === 'L' ? 'Local Authority' : companyInfoSection.panNumber.charAt(3) === 'J' ? 'Artificial Juridical Person' : companyInfoSection.panNumber.charAt(3) === 'G' ? 'Govt' : '') : ''",
              "cssClass": "",
              "dependsOn": [
                "panNumber"
              ],
              "selectAll": "false",
              "dataSource": {
                "data": [
                  {
                    "label": "Company",
                    "value": "Company",
                    "description": ""
                  },
                  {
                    "label": "Person",
                    "value": "Person",
                    "description": ""
                  },
                  {
                    "label": "HUF(Hindu Undivided Family)",
                    "value": "HUF(Hindu Undivided Family)",
                    "description": ""
                  },
                  {
                    "label": "Association of Persons(AOP)",
                    "value": "Association of Persons(AOP)",
                    "description": ""
                  },
                  {
                    "label": "AOP(Trust)",
                    "value": "AOP(Trust)",
                    "description": ""
                  },
                  {
                    "label": "Body of Individuals(BOI)",
                    "value": "Body of Individuals(BOI)",
                    "description": ""
                  },
                  {
                    "label": "Local Authority",
                    "value": "Local Authority",
                    "description": ""
                  },
                  {
                    "label": "Artificial Juridical Person",
                    "value": "Artificial Juridical Person",
                    "description": ""
                  },
                  {
                    "label": "Govt",
                    "value": "Govt",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "dependsOn": [
                  "country"
                ]
              },
              "helperText": [
                "Options are based on the PAN number provided",
                "This field cannot be changed manually"
              ],
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "Add other degree type",
              "description": "",
              "editability": "companyInfoSection.panNumber === ''",
              "placeholder": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A deductee type is required to proceed."
                }
              ],
              "defaultValue": "Company",
              "displayFields": [
                "label",
                "description"
              ],
              "isSystemField": true,
              "maxSelections": "1",
              "validateOnlyIf": "otherStatutoryDetailsSection.tcsApplicable === 'yes'",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "otherStatutoryDetailsSection.tcsApplicable === 'yes'",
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
              "id": "ignoreTcsExemptionLimitForTcsDeduction",
              "name": "ignoreTcsExemptionLimitForTcsDeduction",
              "type": "SELECT",
              "label": "Ignore TCS Exemption Limit For TCS Deduction",
              "layout": {
                "alignment": "vertical",
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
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
              "options": [],
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Select whether to ignore the TCS exemption limit for TCS deduction",
                "Required only if TCS is applicable"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "An ignore TCS exemption limit for TCS deduction is required to proceed."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "otherStatutoryDetailsSection.tcsApplicable === 'yes'",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "otherStatutoryDetailsSection.tcsApplicable === 'yes'",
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
              "id": "tanNumber",
              "name": "tanNumber",
              "step": "1",
              "type": "TEXT",
              "label": "TAN Number",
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
                "Enter the TAN number issued by the Income Tax Department",
                "Must be exactly 10 characters",
                "Format: 4 letters, 5 numbers, 1 letter",
                "Example: ABCD12345F"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., ABCD12345F",
              "validations": [
                {
                  "type": "required",
                  "value": "true",
                  "message": "A TAN number is required to proceed."
                },
                {
                  "type": "pattern",
                  "value": "^[A-Z]{4}[0-9]{5}[A-Z]{1}$",
                  "message": "Please enter a valid TAN number."
                }
              ],
              "defaultValue": "",
              "isSystemField": true,
              "validateOnlyIf": "otherStatutoryDetailsSection.tcsApplicable === 'yes' || otherStatutoryDetailsSection.tdsApplicable === 'yes'",
              "inLineProcessId": "",
              "inLineProcessText": "",
              "conditionalDisplay": "otherStatutoryDetailsSection.tcsApplicable === 'yes' || otherStatutoryDetailsSection.tdsApplicable === 'yes'",
              "inlineProcessTrigger": "",
              "modifiableAttributes": [],
              "readOnlyDisplay": "",
              "formatter": "",
              "min": "",
              "max": ""
            },
            {
              "id": "iecNumber",
              "name": "iecNumber",
              "step": "1",
              "type": "TEXT",
              "label": "IEC Number",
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
                "Enter the Importer Exporter Code (IEC) number issued by DGFT",
                "Must be exactly 10 digits",
                "Numbers only, no letters or special characters",
                "Example: 1234567890"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., 1234567890",
              "validations": [
                {
                  "type": "pattern",
                  "value": "^\\d{10}$",
                  "message": "Please enter a valid IEC number."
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
          "id": "creditCommissionAndPriceListSection",
          "order": "6",
          "title": "Credit , Commissions & Price list",
          "fields": [
            {
              "id": "creditLimit",
              "name": "Credit Limit",
              "type": "NUMBER",
              "label": "Credit Limit",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., 0000",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A credit limit is required to proceed."
                },
                {
                  "type": "Pattern",
                  "value": "^[0-9]+$",
                  "message": "Please enter a valid credit limit."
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
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "creditDays",
              "name": "Credit Days",
              "type": "TEXT",
              "label": "Credit Days",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "e.g., 0000",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A credit days is required to proceed."
                },
                {
                  "type": "Pattern",
                  "value": "^[0-9]+$",
                  "message": "Please enter a valid credit days."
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
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "agentBrokerName",
              "name": "Agent/ Broker Name",
              "type": "SELECT",
              "label": "Agent/ Broker Name",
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
                    "label": "High School Diploma",
                    "value": "high_school",
                    "description": "Secondary education completion"
                  },
                  {
                    "label": "Associate's Degree",
                    "value": "associates",
                    "description": "2-year undergraduate degree"
                  }
                ],
                "type": "STATIC",
                "dependsOn": []
              },
              "helperText": [
                "Select the agent or broker from the list",
                "You can select only one option",
                "Example: High School Diploma"
              ],
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "Add other type",
              "description": "",
              "editability": "",
              "placeholder": "Agent/ Broker Name",
              "validations": [],
              "defaultValue": "",
              "displayFields": [
                "label",
                "description"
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
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "commissionType",
              "name": "Commission Type",
              "type": "SELECT",
              "label": "Commission Type",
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
                    "label": "Quantity",
                    "value": "Quantity",
                    "description": ""
                  },
                  {
                    "label": "Amount",
                    "value": "Amount",
                    "description": "Amount"
                  }
                ],
                "type": "STATIC",
                "method": "GET",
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
                "Select the type of commission",
                "You can select only one option",
                "Example: Quantity"
              ],
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "Add other type",
              "description": "",
              "editability": "",
              "placeholder": "Commission Type",
              "validations": [],
              "defaultValue": "",
              "displayFields": [
                "label",
                "description"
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
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "commissionPercentCommissionPerQuantity",
              "name": "Commission Percent/ Commission per Quantity",
              "type": "TEXT",
              "label": "Commission Percent/ Commission Per Quantity",
              "hidden": "false",
              "layout": {
                "columnCount": "1",
                "labelPosition": "top"
              },
              "formula": "",
              "cssClass": "",
              "dependsOn": [],
              "helperText": [
                "Enter the commission percentage or commission per quantity",
                "Numbers only, no letters or special characters",
                "Example: 5"
              ],
              "visibility": "true",
              "description": "",
              "editability": "",
              "placeholder": "0",
              "validations": [
                {
                  "type": "required",
                  "value": "false",
                  "message": "A commission percent/ commission per quantity is required to proceed."
                },
                {
                  "type": "Pattern",
                  "value": "^[0-9]+$",
                  "message": "Please enter a valid commission percent/ commission per quantity."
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
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "defaultCurrency",
              "name": "Default Currency",
              "type": "SELECT",
              "label": "Default Currency",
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
                    "label": "India",
                    "value": "INR",
                    "description": ""
                  },
                  {
                    "label": "US $",
                    "value": "USA",
                    "description": ""
                  },
                  {
                    "label": "Dirham",
                    "value": "Dubai",
                    "description": ""
                  },
                  {
                    "label": "Pound",
                    "value": "United Kingdom",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "method": "GET",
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
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "Add other type",
              "description": "",
              "editability": "",
              "placeholder": "Default Currency",
              "validations": [],
              "defaultValue": "INR",
              "displayFields": [
                "label",
                "description"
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
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
            },
            {
              "id": "priceList",
              "name": "Price List",
              "type": "SELECT",
              "label": "Price List",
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
                    "label": "Standard Price List",
                    "value": "standardPriceList",
                    "description": ""
                  }
                ],
                "type": "STATIC",
                "dependsOn": []
              },
              "helperText": [],
              "visibility": "true",
              "allowCreate": "false",
              "createLabel": "Add other type",
              "description": "",
              "editability": "",
              "placeholder": "Price List",
              "validations": [],
              "defaultValue": "",
              "displayFields": [
                "label",
                "description"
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
              "formatter": "",
              "step": "",
              "disabled": "",
              "min": "",
              "max": ""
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
      ]
    }