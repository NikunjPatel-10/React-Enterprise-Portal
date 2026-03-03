import React from "react";
import "./ModuleDetails.css";

type SubModule = {
  id: string;
  name: string;
  selected: boolean;
};

type ModuleData = {
  id: string;
  name: string;
  price: number;
  subModules: SubModule[];
};

type Props = {
  defaultModules: { title: string; list: ModuleData[] }[];
  industryModules: { title: string; list: ModuleData[] }[];
};

const ModulesDetails: React.FC<Props> = ({
  defaultModules,
  industryModules,
}) => {


  const getSelectedCustomModules = () => {
    return industryModules.flatMap((section) =>
      section.list
        .filter((module) => module.subModules.some((sub) => sub.selected))
        .map((module) => ({
          ...module,
          subModules: module.subModules.filter((sub) => sub.selected),
        }))
    );
  };

  return (
    <div
      className="modules-detail-popup-container"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="modules-detail-popup-header-row">
        <h2 className="modules-detail-header-title">Your Selected Modules</h2>
        <button
          className="modules-detail-edit-button"
          onClick={() => {
            window.location.href = "/update-modules";
          }}
        >
          Change Modules
        </button>
      </div>

      <div className="modules-detail-section">
        <h3 className="modules-detail-column-title">Default (Pre-selected)</h3>
        <div className="modules-detail-flex">
          {defaultModules.flatMap((group) =>
            group.list.map((module) => (
              <div className="modules-detail-module-card" key={module.id}>
                <div className="modules-detail-module-title-row">
                  <h4 className="modules-detail-module-title">{module.name}</h4>
                  <span className="modules-detail-module-price">
                    {"(₹" + module.price.toLocaleString() + ")"}
                  </span>
                </div>
                <div className="modules-detail-submodule-tags">
                  {module.subModules
                    .filter((sub) => sub.selected)
                    .map((sub) => (
                      <span
                        className="modules-detail-submodule-tag"
                        key={sub.id}
                      >
                        {sub.name}
                      </span>
                    ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="modules-detail-section">
        <h3 className="modules-detail-column-title">
          Customizable (Choose by you)
        </h3>
        <div className="modules-detail-flex">
          {getSelectedCustomModules().map((module) => (
            <div className="modules-detail-module-card" key={module.id}>
              <div className="modules-detail-module-title-row">
                <h4 className="modules-detail-module-title">{module.name}</h4>
                <span className="modules-detail-module-price">
                  {"(₹" + module.price.toLocaleString() + ")"}
                </span>
              </div>
              <div className="modules-detail-submodule-tags">
                {module.subModules.map((sub) => (
                  <span className="modules-detail-submodule-tag" key={sub.id}>
                    {sub.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ModulesDetails;
