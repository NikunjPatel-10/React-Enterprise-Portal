import React, { useState, useEffect, useCallback } from "react";
import "./UserProfileForm.css";
import { DynamicField } from "../../../../../shared/components/Fields/DynamicField/DynamicField";
import {
  FormSchema,
  FormSection,
  FormField,
  Step,
} from "../../../../../shared/utilities/model/form.model";
import { FormProvider, useForm } from "../../../../../store/FormContext";
import Button from "../../../../../shared/components/Buttons/Button";
import { fetchDefaultFormData } from "../../../../../utils/axios";
import { OTPProvider } from "../../../../../store/OTPVerificationContext";
import { getProfileImageFile } from "../../../../../shared/utilities/services/shared.service";
import { base64ToFile } from "../../../../../shared/utilities/functions/base64ToFile";

// This will be our container component
interface DynamicFormProps {
  schema: FormSchema;
  profileData: any;
  onSubmit: (formData: Record<string, any>) => any;
}

export const UserProfileForm: React.FC<DynamicFormProps> = ({
  schema,
  profileData,
  onSubmit,
}) => {
  // Create a mutable copy of the schema that we can modify

  const [mutableSchema, setMutableSchema] = useState<FormSchema>(schema);

  // Pass down the updater function to allow for dynamic schema changes
  const handleUpdateSchema = (newSchema: FormSchema) => {
    setMutableSchema(newSchema);
  };

  return (
    <OTPProvider>
      <FormProvider schema={mutableSchema} onSubmit={onSubmit}>
        <FormRenderer
          onUpdateSchema={handleUpdateSchema}
          profileData={profileData}
        />
      </FormProvider>
    </OTPProvider>
  );
};

// This component handles the rendering of the form based on the current step
interface FormRendererProps {
  onUpdateSchema: (schema: FormSchema) => void;
  profileData: any;
}

const FormRenderer: React.FC<FormRendererProps> = ({
  onUpdateSchema,
  profileData,
}) => {
  const {
    schema,
    state,
    nextStep,
    prevStep,
    submitForm,
    goToStep,
    validateField,
    updateField,
    clearFields,
    updateFormData,
  } = useForm();
  const [lastDropped, setLastDropped] = useState<{
    sectionId: string;
    index: number;
  } | null>(null);

  const [viewType, setViewType] = useState<"horizontal" | "vertical" | null>(
    "vertical"
  );

  // Field editing dialog state

  // Load default data on component mount
  useEffect(() => {
    const loadDefaultData = async () => {
      try {
        const defaultData = await fetchDefaultFormData(profileData);
  
        const fileFields = ['companyLogo', 'gstCertificate', 'panCardImage', 'companyIncorporationCertificate'];
        for (const fieldId of fileFields) {
          if (profileData[fieldId]) {
            try {
              const response = await getProfileImageFile(profileData[fieldId]); // Assuming this works for all file fields
              const res = response.data;
              if (res.rcode === 200) {
                const file = base64ToFile(
                  res?.rdata?.fileBase64,
                  res?.rdata?.fileName,
                  res?.rdata?.fileType || 'application/octet-stream' // Adjust file type based on document type
                );
                const previewUrl = URL.createObjectURL(file);
                defaultData[fieldId] = { file, previewUrl };
              } 
              
            } catch (error) {
              console.log(error);
            }
          }
        }
  
        console.log("defaultData", defaultData);
        updateFormData(defaultData);
      } catch (error) {
        console.error("Failed to load default form data:", error);
      }
    };
  
    loadDefaultData();
  }, []);

  // Find the active steps from the layout options
  const getSteps = useCallback(
    (viewType) => {
      if (
        !schema.layout.layoutOptions ||
        schema.layout.layoutOptions.length === 0
      ) {
        return [];
      }

      // Find the layout option that matches the requested viewType
      const layoutOption = schema.layout.layoutOptions.find(
        (option) =>
          (viewType === "horizontal" && option.type === "stepper") ||
          (viewType === "vertical" && option.type === "list")
      );

      // If no matching option found, return empty array
      if (!layoutOption) {
        return [];
      }

      // Return sorted steps or empty array if no steps exist
      return layoutOption.steps?.sort((a, b) => a.order - b.order) || [];
    },
    [schema.layout.layoutOptions]
  );

  // Usage:

  const steps = getSteps(viewType);

  // Get the current step
  const currentStep = steps.find((step) => step.id === state.currentStep);


  // Get sections for the current step

  let currentStepSections: FormSection[] = [];


  const isLastStep =
    steps.length > 0 && steps[steps.length - 1]?.id === state.currentStep;

  // Check if there are any form-level errors
  const hasFormError = state.errors["submit"] ? true : false;

  // Function to check if all required fields in the current step are valid
  const isCurrentStepValid = (layout: string) => {
    // Get all required fields in current step
    const requiredFields = (
      layout === "vertical" ? schema.sections : currentStepSections
    ).flatMap((section) =>
      section.fields.filter((field) =>
        field.validations?.some(
          (validation) =>
            validation.type === "required" && validation.value === "true"
        )
      )
    );

    // If there are no required fields, the step is valid
    if (requiredFields.length === 0) {
      return true;
    }

    // Check if all required fields are filled and valid
    return requiredFields.every((field) => {
      const value = state.formData[field.id];
      const error = state.errors[field.id];

      // Field is valid if:
      // 1. It has no validation error (error should be undefined or empty string)
      // 2. For required fields, it has a value that's not undefined/null/empty string
      const hasValue =
        value !== undefined &&
        value !== null &&
        (typeof value !== "string" || value.trim() !== "");

      const hasNoError = !error || error === "";

      // console.log(`Field ${field.id}:`, {
      //   value,
      //   hasValue,
      //   error,
      //   hasNoError,
      //   isValid: hasValue && hasNoError,
      // });

      return hasValue && hasNoError;
    });
  };




  // Function to handle sidebar state
  // const useSidebarState = (steps: { id: string }[]) => {
  //   // Function to scroll to a section when clicking on sidebar item
  //   const scrollToSection = (stepId) => {
  //     console.log("stepId", stepId);
  //     goToStep(stepId);

  //     const element = document.getElementById(`step-${stepId}`);
  //     if (element) {
  //       element.scrollIntoView({ behavior: "smooth", block: "start" });
  //     }
  //   };

  //   return {
  //     currentStep,
  //     scrollToSection,
  //   };
  // };

  // Update your component with these changes


  return (
    <div className="dynamic-form">
      {viewType === "vertical"  && (
        <RenderVerticalForm
          steps={getSteps("vertical")}
          currentStep={currentStep}
          schema={schema}
          state={state}
          isCurrentStepValid={isCurrentStepValid}
          hasFormError={hasFormError}
          submitForm={submitForm}
          goToStep={goToStep}
        />
      ) 
      }
    </div>
  );
};

interface VerticalFormProps {
  steps: Step[];
  currentStep: Step | undefined;
  schema: FormSchema;
  state: any;
  isCurrentStepValid: (layout: string) => boolean;
  hasFormError: boolean;
  submitForm: () => void;
  goToStep: (stepId: string) => void;
}

// The VerticalForm component
const RenderVerticalForm: React.FC<VerticalFormProps> = ({
  steps,
  currentStep,
  schema,
  state,
  isCurrentStepValid,
  hasFormError,
  submitForm,
  goToStep,
}) => {
  // Function to scroll to a section when clicking on sidebar item
  const scrollToSection = (stepId: string) => {
    goToStep(stepId);

    const element = document.getElementById(`step-${stepId}`);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  console.log("validationnerror", isCurrentStepValid("vertical"));
  return (
    <div className="vertical-form-container">
      {/* Sidebar navigation */}
      <div className="vertical-sidebar">
        {steps.map((step) => (
          <>
            <div
              key={step.id}
              className={`vertical-sidebar-item ${
                step.id === currentStep?.id ? "active" : ""
              } }`}
              onClick={() => scrollToSection(step.id)}
            >
              {step.title}
            </div>
            <span className="profile-edit-vertical-divider"></span>
          </>
        ))}
      </div>

      {/* Form content - all steps visible */}
      <div className="vertical-form-content">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitForm();
          }}
        >
          {/* Group sections by step */}
          {steps.map((step) => {
            const stepSections = schema.sections
              .filter(
                (section) =>
                  step.sectionId && step.sectionId.includes(section.id)
              )
              .sort((a, b) => a.order - b.order);

            return (
              <div
                key={step.id}
                id={`step-${step.id}`}
                className="vertical-section-anchor"
              >
                {/* Render all sections for this step */}
                {stepSections.map((section) => {
                  const totalColumns = section.layout?.columnCount || 1;
                  // Use the existing buildRows logic
                  const buildRows = (fields: FormField[]) => {
                    const rows: FormField[][] = [];
                    let currentRow: FormField[] = [];
                    let currentSpan = 0;

                    fields.forEach((field) => {
                      const span = field.layout?.columnCount || 1;
                      if (currentSpan + span > totalColumns) {
                        rows.push(currentRow);
                        currentRow = [field];
                        currentSpan = span;
                      } else {
                        currentRow.push(field);
                        currentSpan += span;
                      }
                    });

                    if (currentRow.length > 0) {
                      rows.push(currentRow);
                    }

                    return rows;
                  };

                  const fieldsWithoutProfileImage = section.fields.filter(
                    (field) => field.id !== "profileImage"
                  );
                  const rows = buildRows(fieldsWithoutProfileImage);

                  return (
                    <div key={section.id} className="user-profile-form-section">
                      <div className="section-header">
                        <h3>{section.title}</h3>
                       
                      </div>
                      {section.description && <p>{section.description}</p>}

                      {/* ProfileImage Field */}
                      {section.fields
                        .filter((field) => field.id === "profileImage")
                        .map((field) => (
                          <DynamicField key={field.id} field={field} />
                        ))}

                      {/* Other Fields */}
                      {
                        <div
                          className={`fields-container ${
                            section.layout?.cssClass || ""
                          }`}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "16px",
                          }}
                        >
                          {rows.map((row, rowIndex) => (
                            <div
                              key={rowIndex}
                              style={{
                                display: "grid",
                                gridTemplateColumns: `repeat(${totalColumns}, 1fr)`,
                                gap: "16px",
                                alignItems: "stretch",
                              }}
                            >
                              {row.map((field) => {
                                const span = field.layout?.columnCount || 1;
                                const actualIndex = section.fields.findIndex(
                                  (f) => f.id === field.id
                                );
                                return (
                                  <div
                                    key={field.id}
                                    style={{
                                      gridColumn: `span ${span}`,
                                      height: "100%",
                                      display: "flex",
                                      flexDirection: "column",
                                    }}
                                  >
                                    <DynamicField field={field} />
                                  </div>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      }
                    </div>
                  );
                })}
              </div>
            );
          })}

          {/* Form error message */}
          {hasFormError && (
            <div className="form-error">{state.errors["submit"]}</div>
          )}

          {/* Submit button for vertical form */}
          <div className="form-navigation">
            <Button
              type="submit"
              variant="primary"

              // disabled={
              //   state.isSubmitting ||
              //   !state.isValid ||
              //   !isCurrentStepValid("vertical")
              // }
            >
              {state.isSubmitting
                ? "Submitting..."
                : schema.submitButtonText || "Submit"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
