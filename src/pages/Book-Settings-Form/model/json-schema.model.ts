export const jsonSchemaModel = {
    "layout": {
        "cssClass": "form",
        "columnCount": "1",
        "defaultLayout": "stepper",
        "layoutOptions": [
            {
                "type": "stepper",
                "steps": [
                    {
                        "id": "additionalInfoSection",
                        "order": "1",
                        "title": "Additional Information",
                        "sectionId": [
                            "additionalInfoSection"
                        ],
                        "description": ""
                    }
                ]
            },
            {
                "type": "list",
                "steps": [
                    {
                        "id": "additionalInfoSection",
                        "order": "1",
                        "title": "Additional Information",
                        "sectionId": [
                            "additionalInfoSection"
                        ],
                        "description": ""
                    }
                ]
            }
        ]
    },
    "sections": [
        {
            "id": "additionalInfoSection",
            "order": "1",
            "title": "Additional Fields",
            "fields": [
            ],
            "layout": {
                "cssClass": "additional-info-section",
                "collapsible": "true",
                "columnCount": "4",
                "defaultCollapsed": "false"
            },
            "description": ""
        }
    ],
    "formTitle": "New Book Settings Form",
    "formDescription": "Use this form to onboard a new book settings into the ERP system.",
    "submitButtonText": "Submit Application"
}
