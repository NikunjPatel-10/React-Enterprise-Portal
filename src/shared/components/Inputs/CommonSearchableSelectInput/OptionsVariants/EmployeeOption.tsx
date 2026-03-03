import  { FC, useEffect, useMemo, useState } from "react";
import {
    getInitials,
    getNameColor,
} from "../../../../../core/utilities/constants/core.constant";
import { getProfileImageFile } from "../../../../utilities/services/shared.service.ts";
import "../UserSearchableSelectInput.css";

/* ================= Interfaces ================= */

export interface EmployeeData {
    id: string;
    name: string;
    nickName: string;
    profileImage?: string; // UUID
    state?: string;
    city?: string;
    pincode?: string;
}

interface EmployeeOptionProps {
    item: EmployeeData;
    showCheckbox: boolean;
    selectedOptions?: EmployeeData[];
    value?: string | number | Array<string | number>;
}

/* ================= Helper ================= */

const base64ToFile = (
    base64: string,
    fileName: string,
    mimeType: string
): File => {
    const byteString = atob(base64);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const intArray = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
        intArray[i] = byteString.charCodeAt(i);
    }

    return new File([arrayBuffer], fileName, { type: mimeType });
};

/* ================= Component ================= */

const EmployeeOption: FC<EmployeeOptionProps> = ({
                                                     item,
                                                     showCheckbox,
                                                     selectedOptions = [],
                                                     value,
                                                 }) => {
    const itemId = String(item.id);

    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    /* ===== Selection Logic ===== */

    const isValueSelected = useMemo(() => {
        if (Array.isArray(value)) {
            return value.map(String).includes(itemId);
        }
        return value !== undefined && String(value) === itemId;
    }, [value, itemId]);

    const isObjectSelected = useMemo(
        () => selectedOptions.some(opt => String(opt.id) === itemId),
        [selectedOptions, itemId]
    );

    const isSelected = isValueSelected || isObjectSelected;

    /* ===== Fetch Profile Image ===== */

    useEffect(() => {
        if (
            item.profileImage &&
            typeof item.profileImage === "string" &&
            item.profileImage !== "null"
        ) {
            fetchProfileImage(item.profileImage);
        }
    }, [item.profileImage]);

    const fetchProfileImage = async (fileId: string) => {
        try {
            const response = await getProfileImageFile(fileId);
            const res = response?.data;

            if (res?.rcode === 200 && res?.rdata?.fileBase64) {
                const fileType = res.rdata.fileType?.toLowerCase() || "jpeg";

                const mimeType =
                    fileType === "pdf"
                        ? "application/pdf"
                        : `image/${fileType}`;

                const file = base64ToFile(
                    res.rdata.fileBase64,
                    res.rdata.fileName,
                    mimeType
                );

                const blobUrl = URL.createObjectURL(file);
                setPreviewUrl(blobUrl);
            }
        } catch (error) {
            console.error("Failed to load profile image:", error);
        }
    };

    /* ===== Cleanup Blob URL ===== */

    useEffect(() => {
        return () => {
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        };
    }, [previewUrl]);

    /* ================= Render ================= */

    return (
        <div className={`branch-option-wrapper ${isSelected ? "is-active" : ""}`}>
            {/* ===== Left Content ===== */}
            <div className="branch-content-left branch-options-container">
                {/* Avatar */}
                <div className="common-select-avatar-wrapper">
                    {previewUrl ? (
                        <img
                            src={previewUrl}
                            alt={item.name}
                            className="stacked-avatar image-avatar"
                        />
                    ) : (
                        <div
                            className="stacked-avatar"
                            style={{
                                backgroundColor: getNameColor(item.name),
                            }}
                        >
                            {getInitials(item.name)}
                        </div>
                    )}
                </div>

                {/* Employee Info */}
                <div className="branch-details">
                    <div className="branch-header">
                        <span className="branch-name">{item.name}</span>
                        {item.nickName && (
                            <span className="branch-code-badge"> ({item.nickName})</span>
                        )}
                    </div>

                    {(item.city || item.state || item.pincode) && (
                        <div className="branch-location">
                            {[item.city, item.state].filter(Boolean).join(", ")}
                            {item.pincode && ` - ${item.pincode}`}
                        </div>
                    )}
                </div>
            </div>

            {/* ===== Right Content ===== */}
            <div className="branch-content-right">
        <span
            className={`check-icon option-variant ${
                !showCheckbox && isSelected ? "visible" : "hidden"
            }`}
        >
          ✓
        </span>
            </div>
        </div>
    );
};

export default EmployeeOption;
