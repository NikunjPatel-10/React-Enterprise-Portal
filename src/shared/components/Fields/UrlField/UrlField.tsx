
import {FC, useState} from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import Input from '../../Inputs/Input/Input';
import Button from "../../Buttons/Button.tsx";
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
// import styles from "../../../../pages/CustomerDetails/components/ProfileDetails/ProfileDetails.module.css";


interface UrlFieldProps {
    field: any;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const UrlField: FC<UrlFieldProps> = ({field, value, onChange, onBlur, error, touched, formView}) => {
    const [isLoading, setIsLoading] = useState(false);
    const {evaluateEditability} = useForm();

    const disable = !evaluateEditability(field);
    console.log("disable", disable);
    return (
        <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
            {formView === true ? (
                <div className={styles.profileDetailsField}>{value || '-'}</div>
            ) : (<div style={{position: "relative"}}>
                <Input
                    type="url"
                    placeholder={field.placeholder}
                    errorMessage={error}
                    onBlur={() => {
                        if (
                            field?.inLineProcessId &&
                            field?.inlineProcessTrigger === "ON_BLUR"
                        ) {
                            console.log("ON_BLUR triggered");
                        }
                        onBlur;
                    }}
                    value={value}
                    disabled={disable}
                    onChange={(e) => {
                        onChange(e.target.value);
                        if (
                            field.inLineProcessId &&
                            field.inlineProcessTrigger === "ON_CHANGE"
                        ) {
                            console.log("ON_CHANGE Triggered");
                        }
                    }}
                />
                {(field.inLineProcessId && field.inlineProcessTrigger === "ON_CLICK") && (<Button
                    variant="primary"
                    style={{
                        position: "absolute",
                        top: "3px",
                        right: "3px",
                        height: "calc(100% - 6px)",
                    }}
                    onClick={() => {
                    }}
                    // onBlur={handleVerifyClick}
                    // onChange={handleVerifyClick}
                    disabled={!value || isLoading}
                >
                    {isLoading ? "Processing..." : field.inLineProcessText}
                </Button>)}
            </div>)}
        </FieldWrapper>
    );
};
