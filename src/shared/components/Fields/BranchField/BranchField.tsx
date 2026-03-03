import React, {useState} from "react";
import {FormField} from "../../../utilities/model/form.model";
import {FieldWrapper} from "../../FieldWrapper/FieldWrapper";
import CommonSearchableSelect from "../../Inputs/CommonSearchableSelectInput/CommonSearchableSelect.tsx";
import {FieldTypes} from "../../../../core/utilities/enums/core.enum.ts";
import styles from "../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css";
import {OptionVariant} from "../../Inputs/CommonSearchableSelectInput/utilities/model/user-role-setup.model.ts";
import {
    fetchBranches,
    fetchCustomers, fetchDepartments, fetchDesignations,
    fetchEmployees, fetchSystemUser, fetchVendors
} from "../../Inputs/CommonSearchableSelectInput/utilities/api/selectApis.tsx";

interface FieldProps {
    field: FormField;
    value: string | string[];
    onChange: (value: string | string[]) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
    formValues: Record<string, any>;
}


const apiMap: Record<OptionVariant, Function | null> = {
    branch: fetchBranches,
    employee: fetchEmployees,
    customer: fetchCustomers,
    vendor: fetchVendors,
    department: fetchDepartments,
    designation: fetchDesignations,
    rich: null,
    "name-only": null,
    detailed: null,
    "system-user": fetchSystemUser,
};

export const NewFieldComponent: React.FC<FieldProps> = ({
                                                            field,
                                                            value,
                                                            onChange,
                                                            onBlur,
                                                            error,
                                                            touched,
                                                            formValues,
                                                            formView,
                                                        }) => {

    const [options, setOption] = useState([]);

    const getArrayValue = (val: string | string[]): string[] => {
        if (Array.isArray(val)) return val;
        if (val?.trim() !== "") return val.split(",");
        return [];
    };
    const dependsOnValue = field.dependsOn?.length
        ? formValues[field.dependsOn[0]]   // currently supporting single dependency
        : "";

    /** ------------------- API FETCH FOR FORM VIEW ------------------- */
    React.useEffect(() => {
        if (!formView) return;

        const variant: OptionVariant =
            field?.type === FieldTypes.USER
                ? "system-user"
                : field?.type.toString().toLowerCase();

        const apiFn = apiMap[variant];

        if (!apiFn) return;

        (async () => {
            try {
                const response = await apiFn();

                const list =
                    response?.data ||  // in case your API returns directly
                    [];


                setOption(list);
            } catch (e) {
                console.error("Failed to fetch options", e);
            }
        })();
    }, [formView, field?.type]);


    /** ---------------- FORM VIEW MODE ---------------- */
    if (formView) {
        // MULTI SELECT VIEW
        if (field?.multiSelect === "true") {
            const selectedLabels = options
                .filter(opt => value.includes(opt?.id))
                .map(opt => opt?.name);

            return (
                <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
                    <div className={styles.profileDetailsField}>
                        {selectedLabels.length > 0 ? selectedLabels.join(", ") : "-"}
                    </div>
                </FieldWrapper>
            );
        }

        // SINGLE SELECT VIEW
        const selectedLabel =
            options.find(option => option?.id.toString() === value.toString())?.name || "-";

        return (
            <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
                <div className={styles.profileDetailsField}>{selectedLabel}</div>
            </FieldWrapper>
        );
    }

    /** ---------------- EDIT MODE ---------------- */
    return (
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
            <CommonSearchableSelect
                value={getArrayValue(value)}
                onChange={(e) => onChange(e)}
                showClearButton={true}
                behavior={
                    field?.multiSelect === "true"
                        ? (field?.searchable === "true" ? "multi-select-search" : "multi-select")
                        : (field?.searchable === "true" ? "single-select-search" : "single-select")
                }
                placeholder={field?.placeholder}
                optionVariant={
                    field?.type === FieldTypes.USER
                        ? "system-user"
                        : field?.type.toString().toLowerCase()
                }
                errorMessage={error}
                setOption={setOption}
                dynamicField={true}
                paginationEnabled={field?.pagination === "true"}  // ⭐ NEW
                pageSize={field?.pageSize ?? 100}
                dependsOn={dependsOnValue}// ⭐ NEW
                showAllOptionOnBranchField={true}
            />
        </FieldWrapper>
    );

};

