import React from "react";
import styles from "./SelectedModules.module.css";
import Button from "../../../../shared/components/Buttons/Button";
import { ArrowRightColored } from "../../../../shared/utilities/assets/shared.assets";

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

const SelectedModules: React.FC<Props> = ({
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
      className={styles["selected-modules-popup-container"]}
      onClick={(e) => e.stopPropagation()}
    >
      <div className={styles["selected-modules-popup-header-row"]}>
        <h2 className={styles["selected-modules-header-title"]}>
          Your Selected Modules
        </h2>
        <Button
        variant="secondary"
          className={styles["selected-modules-edit-button"]}
          onClick={() => {
            window.location.href = "/payment";
          }}
        >
          Change Plan <img src={ArrowRightColored}/>
        </Button>
      </div>

      <div className={styles["selected-modules-section"]}>
        <h3 className={styles["selected-modules-column-title"]}>
          Default (Pre-selected)
        </h3>
        <div className={styles["selected-modules-grid"]}>
          {defaultModules.flatMap((group) =>
            group.list.map((module) => (
              <div
                className={styles["selected-modules-module-card"]}
                key={module.id}
              >
                <div className={styles["selected-modules-module-title-row"]}>
                  <h4 className={styles["selected-modules-module-title"]}>
                    {module.name}
                  </h4>
                  {/* <span className={styles["selected-modules-module-price"]}>
                    {"(₹" + module.price.toLocaleString() + ")"}
                  </span> */}
                </div>
                <div className={styles["selected-modules-submodule-tags"]}>
                  {module.subModules
                    .filter((sub) => sub.selected)
                    .map((sub) => (
                      <span
                        className={styles["selected-modules-submodule-tag"]}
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

      <div className={styles["selected-modules-section"]}>
        <h3 className={styles["selected-modules-column-title"]}>
          Customizable (Choose by you)
        </h3>
        <div className={styles["selected-modules-grid"]}>
          {getSelectedCustomModules().map((module) => (
            <div
              className={styles["selected-modules-module-card"]}
              key={module.id}
            >
              <div className={styles["selected-modules-module-title-row"]}>
                <h4 className={styles["selected-modules-module-title"]}>
                  {module.name}
                </h4>
                <span className={styles["selected-modules-module-price"]}>
                  {"(₹" + module.price.toLocaleString() + ")"}
                </span>
              </div>
              <div className={styles["selected-modules-submodule-tags"]}>
                {module.subModules.map((sub) => (
                  <span
                    className={styles["selected-modules-submodule-tag"]}
                    key={sub.id}
                  >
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

export default SelectedModules;