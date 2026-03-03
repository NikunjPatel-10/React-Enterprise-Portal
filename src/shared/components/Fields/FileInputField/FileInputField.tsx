// src/components/fields/TextField.tsx
import React, {useEffect, useState} from 'react';
import {FieldWrapper} from '../../FieldWrapper/FieldWrapper';
import {FormField} from '../../../utilities/model/form.model';
import FileInput from '../../Inputs/FileInput/FileInput';
import FileUploader from '../../FileUploader/FileUploader';
import {getProfileImageFile} from "../../../utilities/services/shared.service.ts";
import {base64ToFile} from "../../../utilities/functions/base64ToFile.ts";
import {useForm} from "../../../../store/FormContext.tsx";
import styles from './../../../../pages/ResourceEnrichmentDetails/components/ProfileDetails/ProfileDetails.module.css'
import {FieldTypeExtension, FieldTypes} from "../../../../core/utilities/enums/core.enum.ts";

interface FileInputField {
    field: FormField;
    value: string; // Only stores file path/name as string
    onChange: (value: { file: File; previewUrl: string } | null) => void;
    onBlur: () => void;
    error?: string;
    touched?: boolean;
    formView?: boolean;
}

export const FileInputField: React.FC<FileInputField> = ({
                                                             field,
                                                             value,
                                                             onChange,
                                                             onBlur,
                                                             error,
                                                             touched,
                                                             formView,
                                                         }) => {


    const [previewUrl, setPreviewUrl] = useState<any>(null);
    const [fileInfo, setFileInfo] = useState<any>(null);
    const [fileName, setFileName] = useState<string | null>(null);

    const {evaluateEditability} = useForm();
    const disable = !evaluateEditability(field);

    useEffect(() => {
        getFileApi(value).then(r => console.log("r", r));
    }, [value]);

    const getFileApi = async (val: any) => {
        if (val) {
            if (typeof val !== "string") {
                console.log("It's a object");
            } else {
                if(val !== 'null'){
                    try {
                        const response = await getProfileImageFile(value);
                        const res = response.data;
                        if (res.rcode === 200) {
                            const mimeType =
                                res?.rdata?.fileType?.toLowerCase() === "pdf"
                                    ? "application/pdf"
                                    : `image/${res?.rdata?.fileType ?? "jpeg"}`;

                            const profileFile = base64ToFile(
                                res?.rdata?.fileBase64,
                                res?.rdata?.fileName,
                                mimeType
                            );

                            const blobUrl = URL.createObjectURL(profileFile);
                            setPreviewUrl(blobUrl);
                            setFileInfo(res?.rdata?.fileType);
                            setFileName(res?.rdata?.fileName);

                        }

                    } catch (error) {
                        console.log(error);
                    }
                }
            }
        }
    }

    if (formView === true) {
        // When in form view mode, only show the label and value
        return (
            <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
                {previewUrl && fileInfo ? (
                    (() => {
                        const fileExtension = fileInfo.toLowerCase();
                        if ([FieldTypeExtension.JPG, FieldTypeExtension.JPEG, FieldTypeExtension.PNG, FieldTypeExtension.GIF, FieldTypeExtension.WEBP, FieldTypeExtension.SVG].includes(fileExtension)) {
                            return (
                                <a
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label="View image"
                                    className={styles.profileDetailsField}
                                >
                                <img
                                    src={previewUrl}
                                    alt="file"
                                    className={styles.profileDetailsFieldLogo}
                                />
                                </a>
                            );
                        }else {
                            return (
                                <a
                                    className={styles.profileDetailsField}
                                    href={previewUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={fileName ?? "View file"}
                                >
                                    {fileName ?? "View File"}
                                </a>

                            );
                        }
                    })()
                ) : (
                    <div className={styles.profileDetailsField}>{value || '-'}</div>
                )}
            </FieldWrapper>
        );
    }

    return (
            <FieldWrapper field={field} error={error} touched={touched} formView={formView}>
                {(field.type === FieldTypes.ATTACHMENT) ? (
                    <FileInput
                        field={field}
                        disabled={disable}
                        acceptedFileTypes={field.allowedFileTypes ?? [".jpg",".jpeg",".png"]}
                        onUploadSuccess={onChange}
                        onChange={onChange}
                        placeholder={field.placeholder}
                        url={previewUrl}
                        errorMessage={error}
                    />
                ) : (
                    <FileUploader
                        field={field}
                        disabled={disable}
                        acceptedFileTypes={field.allowedFileTypes ?? [".jpg",".jpeg",".png"]}
                        onUploadSuccess={onChange}
                        onChange={onChange}
                        url={previewUrl}
                        placeholder={field.placeholder}
                        errorMessage={error}
                    />
                )}
            </FieldWrapper>
    );
};












