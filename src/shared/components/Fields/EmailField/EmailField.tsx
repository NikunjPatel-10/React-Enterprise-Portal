import {FC, useState} from "react";
import {FormField} from "../../../utilities/model/form.model";
import {FieldWrapper} from "../../FieldWrapper/FieldWrapper";
import Input from "../../Inputs/Input/Input";
import Button from "../../Buttons/Button";
import {useForm} from "../../../../store/FormContext.tsx";
import { useInlineProcess } from "../../../../utils/inlineProcess";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'

interface EmailFieldProps {
    field: FormField;
    value: string;
    onChange: (value: string) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const EmailField: FC<EmailFieldProps> = ({
                                                    field,
                                                    value,
                                                    onChange,
                                                    onBlur,
                                                    error,
                                                    touched,
                                                    formView,
                                                }) => {
    const [isOTPSubmitted, setIsOTPSubmitted] = useState(false);
    const {evaluateEditability} = useForm();
    const {
        isLoading, 
        apiStatus, 
        apiError, 
        setApiError, 
        setApiStatus, 
        processInlineEvent
    } = useInlineProcess();

    const disable = !evaluateEditability(field);
    return (
        <FieldWrapper field={field} error={error || apiError} touched={touched}  formView={formView}>
            {formView === true ?  (
                <div  className={styles.profileDetailsField}>{value || '-'}</div>
            ) :(<div style={{position: "relative"}}>
                <Input
                    type="email"
                    onBlur={() => {
                        processInlineEvent(field, value, "ON_BLUR");
                        onBlur();
                    }}
                    value={value}
                    disabled={disable}
                    errorMessage={error}
                    onChange={(e) => {
                        onChange(e.target.value);
                        processInlineEvent(field, e.target.value, "ON_CHANGE");
                    }}
                    placeholder={field.placeholder}
                    error={(!!error && touched) || !!apiError}
                />
                {(field.inLineProcessId && field.inlineProcessTrigger === "ON_CLICK") && (<Button
                    variant="primary"
                    style={{
                        position: "absolute",
                        top: "3px",
                        right: "3px",
                        height: "calc(100% - 6px)",
                    }}
                    onClick={() => processInlineEvent(field, value, "ON_CLICK")}
                    disabled={!value || isLoading}
                >
                    {isLoading ? "Processing..." : field.inLineProcessText}
                </Button>)}


                {/*{isOTPSubmitted ? (
          <div
            style={{
              position: "absolute",
              top: "3px",
              right: "3px",
              height: "calc(100% - 6px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 16px",
              backgroundColor: "#F0FDF4",
              borderRadius: "4px",
              color: "#16A34A",
              fontWeight: 500,
            }}
          >
            <img
              src={LightGreenCheck}
              alt="Verified"
              style={{ marginRight: "8px" }}
            />
            Verified
          </div>
        ) : (
          <Button
            variant="primary"
            style={{
              position: "absolute",
              top: "3px",
              right: "3px",
              height: "calc(100% - 6px)",
            }}
            onClick={handleVerifyClick}
            // onBlur={handleVerifyClick}
            // onChange={handleVerifyClick}
            disabled={!value || isLoading}
          >
            {isLoading ? "Sending..." : field.inLineProcessText}
          </Button>
        )}*/}
            </div>)}
        </FieldWrapper>
    );
};
