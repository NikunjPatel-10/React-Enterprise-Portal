import React, { useState, useEffect, useRef } from "react";
import SelectInput from "../../Inputs/SelectInput/SelectInput.tsx";
import "./ViewSelectionPopup.css";
import { FormSection, Step } from "../../../utilities/model/form.model.ts";
import {
  AddSquare,
  Delete,
  Pencil,
  ArrowLeft,
} from "../../../utilities/assets/shared.assets.ts";
import Input from "../../Inputs/Input/Input.tsx";
import TextAreaArea from "../../Inputs/TextArea/TextArea.tsx";
import Button from "../../Buttons/Button.tsx";
import { saveCustomerSchema } from "../../../../pages/Customer-Form/utilities/services/customer-form.service.ts";
import Loader from "../../Loader/Loader.tsx";

interface ViewSelectionPopupProps {
  isOpen: boolean;
  onClose: () => void;
  stepperSteps: Step[];
  listSteps: Step[];
  sections: FormSection[];
  onConfirm: (
      viewType: "horizontal" | "vertical",
      selectedSections?: Record<string, string[]>
  ) => void;
  onUpdateSteps: (steps: Step[]) => void;
  onUpdateSections: (sections: FormSection[]) => void;
  setViewType: (viewType: "horizontal" | "vertical") => void;
  schema: any;
  screenName:string,
  setIsViewSelectionOpen:(data:boolean)=> void,
  setShowSuccessPopup:(data:boolean)=> void
}

const ViewSelectionPopup: React.FC<ViewSelectionPopupProps> = ({
                                                                 isOpen,
                                                                 onClose,
                                                                 stepperSteps,
                                                                 listSteps,
                                                                 sections,
                                                                 onConfirm,
                                                                 onUpdateSteps,
                                                                 setViewType,
                                                                 schema,
                                                                 screenName,
                                                                 setShowSuccessPopup,
                                                                 setIsViewSelectionOpen
                                                               }) => {
  const [selectedSections, setSelectedSections] = useState<
      Record<string, string[]>
  >({});
  const [selectedVerticalSections, setSelectedVerticalSections] = useState<
      Record<string, string>
  >({});
  const [horizontalSteps, setHorizontalSteps] = useState<Step[]>([
    ...stepperSteps,
  ]);
  const [verticalSteps, setVerticalSteps] = useState<Step[]>([...listSteps]);
  const [isAddingNewStep, setIsAddingNewStep] = useState(false);
  const [newStepTitle, setNewStepTitle] = useState("");
  const [newStepDescription, setNewStepDescription] = useState("");
  const [editingStepId, setEditingStepId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<
      "horizontal" | "vertical" | "layout"
  >("horizontal");
  const [defaultView, setDefaultView] = useState<"stepper" | "list">(schema?.layout?.defaultLayout);
  const [isInitialized, setIsInitialized] = useState(false);
  const popupRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(false);


  // Create section options from all sections
  const sectionOptions = sections.map((section) => ({
    label: section.title,
    value: section.id,
  }));

  // Layout type options for the new dropdown
  const layoutOptions = [
    { label: "Horizontal View", value: "stepper" },
    { label: "Vertical View", value: "list" },
  ];

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
          popupRef.current &&
          !popupRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  // Initialize data when popup opens
  useEffect(() => {
    if (
        isOpen &&
        (horizontalSteps.length > 0 || verticalSteps.length > 0) &&
        !isInitialized
    ) {
      setHorizontalSteps([...stepperSteps]);
      setVerticalSteps([...listSteps]);

      const newSelectedSections: Record<string, string[]> = {};
      const newSelectedVerticalSections: Record<string, string> = {};

      stepperSteps.forEach((step) => {
        if (step.sectionId && Array.isArray(step.sectionId)) {
          newSelectedSections[step.id] = [...step.sectionId];
        } else if (step.sectionId) {
          newSelectedSections[step.id] = [step.sectionId as string];
        } else {
          newSelectedSections[step.id] = [];
        }
      });

      listSteps.forEach((step) => {
        if (
            step.sectionId &&
            Array.isArray(step.sectionId) &&
            step.sectionId.length > 0
        ) {
          newSelectedVerticalSections[step.id] = step.sectionId[0];
        } else if (step.sectionId && typeof step.sectionId === "string") {
          newSelectedVerticalSections[step.id] = step.sectionId;
        }
      });

      setSelectedSections(newSelectedSections);
      setSelectedVerticalSections(newSelectedVerticalSections);
      setIsInitialized(true);
      setIsAddingNewStep(false);
      setNewStepTitle("");
      setNewStepDescription("");
      setEditingStepId(null);
    }
  }, [isOpen, stepperSteps, listSteps, isInitialized, setViewType]);

  // Reset initialization when popup closes
  useEffect(() => {
    if (!isOpen) {
      setIsInitialized(false);
    }
  }, [isOpen]);

  // Scroll to top when switching views
  useEffect(() => {
    if (popupRef.current) {
      popupRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [currentView]);


  const handleSectionsChange = (stepId: string, value: string | string[]) => {


    // Helper: find section by id and extract icon if exists
    const getIconFromSection = (sectionId: string) => {
      const section = schema.sections.find((s: any) => s.id === sectionId);
      return section?.icon || null; // return icon string or null if not present
    };

    if (currentView === "horizontal") {
      if (Array.isArray(value)) {
        setSelectedSections((prev) => ({
          ...prev,
          [stepId]: value,
        }));

        // Sync horizontal steps + inject icon if section has one
        setHorizontalSteps((prev) =>
            prev.map((step) =>
                step.id === stepId
                    ? {
                      ...step,
                      sectionId: value,
                      // Only override icon if at least one selected section has an icon
                      // You can customize this logic (e.g. take first, or prioritize, etc.)
                      // icon:
                      //   value.length > 0
                      //     ? getIconFromSection(value[0]) || step.icon // fallback to existing
                      //     : step.icon,
                    }
                    : step
            )
        );
      }
    } else if (currentView === "vertical") {
      if (typeof value === "string") {
        setSelectedVerticalSections((prev) => ({
          ...prev,
          [stepId]: value,
        }));

        const selectedSectionId = value;
        const newIcon = selectedSectionId ? getIconFromSection(selectedSectionId) : null;

        setVerticalSteps((prev) =>
            prev.map((step) =>
                step.id === stepId
                    ? {
                      ...step,
                      sectionId: selectedSectionId ? [selectedSectionId] : [],
                      // Only update icon if the section has one; otherwise keep existing
                      ...(newIcon ? { icon: newIcon } : {}),
                    }
                    : step
            )
        );
      }
    }
  };

  const handleAddNewStep = () => {
    setIsAddingNewStep(true);
  };

  const handleCancelNewStep = () => {
    setIsAddingNewStep(false);
    setNewStepTitle("");
    setNewStepDescription("");
  };

  const handleEditStep = (stepId: string) => {
    setEditingStepId(stepId);
    const currentSteps =
        currentView === "horizontal" ? horizontalSteps : verticalSteps;
    const step = currentSteps.find((s) => s.id === stepId);
    if (step) {
      setNewStepTitle(step.title);
      setNewStepDescription(step.description || "");
    }
  };

  const handleSaveNewStep = () => {
    if (!newStepTitle.trim()) return;

    const newStep: Step = {
      id: newStepTitle,
      title: newStepTitle,
      description: newStepDescription || "",
      order:
          currentView === "horizontal"
              ? (horizontalSteps.length + 1).toString()
              : (verticalSteps.length + 1).toString(),
      sectionId: [],
    };

    if (currentView === "horizontal") {
      const updatedSteps = [...horizontalSteps, newStep];
      setHorizontalSteps(updatedSteps);
      setSelectedSections((prev) => ({
        ...prev,
        [newStep.id]: [],
      }));
      onUpdateSteps(updatedSteps);
    } else {
      const updatedSteps = [...verticalSteps, newStep];
      setVerticalSteps(updatedSteps);
      setSelectedVerticalSections((prev) => ({
        ...prev,
        [newStep.id]: "",
      }));
      onUpdateSteps(updatedSteps);
    }

    setIsAddingNewStep(false);
    setNewStepTitle("");
    setNewStepDescription("");
  };

  const handleUpdateStep = () => {
    if (!editingStepId || !newStepTitle.trim()) return;

    if (currentView === "horizontal") {
      const updatedSteps = horizontalSteps.map((step) =>
          step.id === editingStepId
              ? {
                ...step,
                title: newStepTitle,
                description: newStepDescription || "",
              }
              : step
      );
      setHorizontalSteps(updatedSteps);
      onUpdateSteps(updatedSteps);
    } else {
      const updatedSteps = verticalSteps.map((step) =>
          step.id === editingStepId
              ? {
                ...step,
                title: newStepTitle,
                description: newStepDescription || "",
              }
              : step
      );
      setVerticalSteps(updatedSteps);
      onUpdateSteps(updatedSteps);
    }

    setEditingStepId(null);
    setNewStepTitle("");
    setNewStepDescription("");
  };

  const handleDeleteStep = (stepId: string) => {
    if (currentView === "horizontal") {
      const updatedSteps = horizontalSteps.filter((step) => step.id !== stepId);
      setHorizontalSteps(updatedSteps);
      setSelectedSections((prev) => {
        const updated = { ...prev };
        delete updated[stepId];
        return updated;
      });
      onUpdateSteps(updatedSteps);
    } else {
      const updatedSteps = verticalSteps.filter((step) => step.id !== stepId);
      setVerticalSteps(updatedSteps);
      setSelectedVerticalSections((prev) => {
        const updated = { ...prev };
        delete updated[stepId];
        return updated;
      });
      onUpdateSteps(updatedSteps);
    }
  };

  const handleConfirmHorizontal = () => {
    const updatedHorizontalSteps = horizontalSteps.map((step) => ({
      ...step,
      sectionId: selectedSections[step.id] || [],
    }));

    onUpdateSteps(updatedHorizontalSteps);
    setCurrentView("vertical");
    setViewType("vertical");
  };

  const handleConfirmVertical = () => {
    const updatedVerticalSteps = verticalSteps.map((step) => ({
      ...step,
      sectionId: selectedVerticalSections[step.id] ? [selectedVerticalSections[step.id]] : [] || [],
    }));

    onUpdateSteps(updatedVerticalSteps);

    setCurrentView("layout");
  };

  /**
   * for saving a dynamic form
   * for selecting a layout
   */
  const handleConfirmLayout = async () => {
    setLoading(true);

    try {
      // IMPORTANT: verticalSteps is now ALWAYS up-to-date with selected sections
      // Because we update it immediately in handleSectionsChange

      const finalVerticalSteps = verticalSteps.map((step) => ({
        ...step,
        sectionId: selectedVerticalSections[step.id]
            ? [selectedVerticalSections[step.id]]
            : [],
      }));

      // Update parent with final steps (with correct sectionId)
      onUpdateSteps(finalVerticalSteps);

      // Build the selectedSections object expected by onConfirm
      const selectedSectionsForConfirm: Record<string, string[]> = {};
      Object.entries(selectedVerticalSections).forEach(([stepId, sectionId]) => {
        if (sectionId) {
          selectedSectionsForConfirm[stepId] = [sectionId];
        }
      });

      // Trigger the confirmation (this might close popup or switch view)
      onConfirm("vertical", selectedSectionsForConfirm);

      // Update schema with new default layout
      const updatedSchema = JSON.parse(JSON.stringify(schema));

      updatedSchema.layout.defaultLayout = defaultView;
      updatedSchema.layout.steps = {
        horizontal: horizontalSteps.map(s => ({
          ...s,
          sectionId: selectedSections[s.id] || []
        })),
        // vertical: verticalSteps.map(s => ({
        //   ...s,
        //   sectionId: selectedVerticalSections[s.id] ?  || []
        // })),
        vertical: finalVerticalSteps
      };



      const formSchema = {
        json: updatedSchema,
        screenName: screenName,
        description: "Dynamic form with configured layout",
      };

      const response = await saveCustomerSchema(formSchema);
      const res = response.data;

      if (res.rcode === 200) {
        setShowSuccessPopup(true);
        setIsViewSelectionOpen(false); // Close popup on success
        onClose(); // Or however you want to handle closure
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleBackToHorizontal = () => {
    setCurrentView("horizontal");
  };

  const handleBackToVertical = () => {
    setCurrentView("vertical");
  };



  const hasSectionsAssigned = () => {
    if (currentView === "horizontal") {
      return Object.values(selectedSections).some((arr) => arr.length > 0);
    } else if (currentView === "vertical") {
      return (
          Object.keys(selectedVerticalSections).length > 0 &&
          Object.values(selectedVerticalSections).some((val) => val !== "")
      );
    }
    return true; // For layout view, we don't need section assignment
  };

  const areAllSectionsAssigned = () => {
    if (currentView === "horizontal") {
      const allAssignedSections = new Set(
          Object.values(selectedSections).flat()
      );
      return allAssignedSections.size === sectionOptions.length;
    } else if (currentView === "vertical") {
      const assignedSections = new Set(Object.values(selectedVerticalSections));
      return (
          assignedSections.size === sectionOptions.length &&
          assignedSections.size > 0 &&
          !assignedSections.has("")
      );
    }
    return true; // For layout view
  };

  const renderNewStepForm = () => (
      <div className="new-step-container">
        <span className="step-number">New Step</span>
        <Input
            type="text"
            value={newStepTitle}
            onChange={(e) => setNewStepTitle(e.target.value)}
            placeholder="Step title"
        />
        <TextAreaArea
            value={newStepDescription}
            onChange={(e) => setNewStepDescription(e.target.value)}
            placeholder="Step description (optional)"
            rows={3}
        />
        <div className="new-step-actions">
          <Button variant="secondary" onClick={handleCancelNewStep}>
            Cancel
          </Button>
          <Button
              variant="primary"
              onClick={handleSaveNewStep}
              disabled={!newStepTitle.trim()}
          >
            Create Step
          </Button>
        </div>
      </div>
  );

  if (!isOpen) return null;

  const currentSteps =
      currentView === "horizontal" ? horizontalSteps : verticalSteps;

  return (
      <>
        <div className="popup-overlay">
          <div
              className="popup-content"
              ref={popupRef}
              style={{ overflowY: "auto", maxHeight: "90vh" }}
          >
            {currentView === "horizontal" ? (
                <>
                  <h2 className="popup-title">Configure Horizontal Layout</h2>
                </>
            ) : currentView === "vertical" ? (
                <>
                  <div className="vertical-header">
                    <button className="back-button" onClick={handleBackToHorizontal}>
                      <img src={ArrowLeft} alt="Back" />
                    </button>
                    <h2 className="popup-title">Configure Vertical Layout</h2>
                  </div>
                </>
            ) : (
                <>
                  <div className="vertical-header">
                    <button className="back-button" onClick={handleBackToVertical}>
                      <img src={ArrowLeft} alt="Back" />
                    </button>
                    <h2 className="popup-title">Configure Layout Type</h2>
                  </div>
                </>
            )}

            <div className="form-layout-container">
              {currentView === "layout" ? (
                  <div className="layout-selection-container">
                    <SelectInput
                        options={layoutOptions}
                        value={defaultView}
                        onChange={(value) =>
                            setDefaultView(value as "stepper" | "list")
                        }
                        placeholder="Select default layout type"
                        multiSelect={false}
                    />
                  </div>
              ) : (
                  <div className="steps-container">
                    {currentSteps.length === 0 ? (
                        <div className="no-steps-container">
                          {isAddingNewStep ? (
                              renderNewStepForm()
                          ) : (
                              <Button variant="primary" onClick={handleAddNewStep}>
                                Create Your First Step
                              </Button>
                          )}
                        </div>
                    ) : (
                        <>
                          {currentSteps.map((step, index) => {
                            if (editingStepId === step.id) {
                              return (
                                  <div key={step.id} className="step-edit-container">
                                    <span className="step-number">Step {index + 1}:</span>
                                    <div className="step-edit-form">
                                      <Input
                                          type="text"
                                          value={newStepTitle}
                                          onChange={(e) => setNewStepTitle(e.target.value)}
                                          placeholder="Step title"
                                      />
                                      <TextAreaArea
                                          value={newStepDescription}
                                          onChange={(e) =>
                                              setNewStepDescription(e.target.value)
                                          }
                                          placeholder="Step description (optional)"
                                          rows={3}
                                      />
                                      <div className="step-edit-actions">
                                        <Button
                                            variant="secondary"
                                            onClick={() => setEditingStepId(null)}
                                        >
                                          Cancel
                                        </Button>
                                        <Button
                                            variant="primary"
                                            onClick={handleUpdateStep}
                                            disabled={!newStepTitle.trim()}
                                        >
                                          Update
                                        </Button>
                                      </div>
                                    </div>
                                  </div>
                              );
                            }

                            return (
                                <div key={step.id} className="step-item">
                                  <div className="step-header">
                                    <div className="step-title-container">
                            <span className="step-number">
                              Step {index + 1}:
                            </span>
                                      <h3 className="step-title">{step.title}</h3>
                                    </div>
                                    <div className="step-actions">
                                      <button
                                          className="icon-button"
                                          onClick={() => handleEditStep(step.id)}
                                          aria-label="Edit step"
                                      >
                              <span className="edit-icon">
                                <img src={Pencil} alt="Edit" />
                              </span>
                                      </button>
                                      <button
                                          className="icon-button"
                                          onClick={() => handleDeleteStep(step.id)}
                                          aria-label="Delete step"
                                      >
                              <span className="delete-icon">
                                <img src={Delete} alt="Delete" />
                              </span>
                                      </button>
                                    </div>
                                  </div>

                                  {step.description && (
                                      <p className="step-description">{step.description}</p>
                                  )}

                                  <div className="step-sections">
                                    {currentView === "horizontal" ? (
                                        <SelectInput
                                            options={sectionOptions}
                                            value={selectedSections[step.id] || []}
                                            onChange={(value) =>
                                                handleSectionsChange(step.id, value)
                                            }
                                            placeholder="Select sections for this step"
                                            multiSelect={true}
                                            showSelectedAsDisabled={true}
                                            allSelectedValues={Object.values(
                                                selectedSections
                                            ).flat()}
                                        />
                                    ) : (
                                        <SelectInput
                                            options={sectionOptions}
                                            value={selectedVerticalSections[step.id] || ""}
                                            onChange={(value) =>
                                                handleSectionsChange(step.id, value as string)
                                            }
                                            placeholder="Select a section for this step"
                                            multiSelect={false}
                                            allSelectedValues={Object.values(
                                                selectedVerticalSections
                                            )}
                                            showSelectedAsDisabled={true}
                                        />
                                    )}
                                  </div>
                                </div>
                            );
                          })}

                          {isAddingNewStep && renderNewStepForm()}

                          <div className="add-step-container">
                            <button
                                className="add-new-step-button"
                                onClick={handleAddNewStep}
                                disabled={areAllSectionsAssigned() || isAddingNewStep}
                            >
                              <img src={AddSquare} alt="Add step" />
                              <span>Add New Step</span>
                            </button>
                          </div>
                        </>
                    )}
                  </div>
              )}
            </div>

            <div className="popup-actions">
              <Button variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              {currentView === "horizontal" ? (
                  <Button
                      variant="primary"
                      onClick={handleConfirmHorizontal}
                      disabled={currentSteps.length === 0 || !hasSectionsAssigned()}
                  >
                    Next: Configure Vertical Layout
                  </Button>
              ) : currentView === "vertical" ? (
                  <Button
                      variant="primary"
                      onClick={handleConfirmVertical}
                      disabled={currentSteps.length === 0 || !hasSectionsAssigned()}
                  >
                    Next: Configure Layout Type
                  </Button>
              ) : (
                  <>
                    <Button
                        variant="primary"
                        onClick={handleConfirmLayout}
                        disabled={loading}
                    >
                      Complete Configuration
                    </Button>
                  </>
              )}
            </div>
          </div>
        </div>

      </>
  );
};

export default ViewSelectionPopup;