import React, {useMemo, useState, useEffect} from "react";
import {useNavigate, useSearchParams} from "react-router-dom";
import SearchableSelectInput from "../../shared/components/Inputs/SearchableSelectInput/SearchableSelectInput";
import Button from "../../shared/components/Buttons/Button";
import SearchableMultiSelectInput
    from "../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput";
import ImageUploader from "../../shared/components/ImageUploader/ImageUploader.tsx";
import ToggleSwitch from "../../shared/components/ToggleSwitch/ToggleSwitch";
import SelectInput from "../../shared/components/Inputs/SelectInput/SelectInput.tsx";
import Input from "../../shared/components/Inputs/Input/Input";
import NumberStepper from "../../shared/components/NumberStepper/NumberStepper.tsx";
import styles from "../Static-Form/utilities/services/staticForm.module.css";
import Tabs from "../../shared/components/Tab/Tabs.tsx";
import {staticFormSchema} from "./utilities/model/staticFormSchema.model";
import {DynamicField} from "../../shared/components/Fields/DynamicField/DynamicField.tsx";
import {DndProvider} from "react-dnd";
import {HTML5Backend} from "react-dnd-html5-backend";
import {OTPProvider} from "../../store/OTPVerificationContext.tsx";
import {FormProvider} from "../../store/FormContext.tsx";

interface ImageData {
    id: string;
    file: File;
}

interface TradingFormula {
    id: string;
    name: string;
}


interface FormData {
    productName: string;
    categoryHierarchy: string;
    productCode: string;
    stockCategory: string[];
    stockEffect: boolean;
    taxInformation: {
        gstCategory: string;
        typeOfSupply: string;
        hsnCode: string;
        gstRate: string;
        tdsApplicable: boolean;
        tdsNatureOfPayment: string;
        tcsApplicable: boolean;
        tcsNatureOfPayment: string;
    };
    unitInformation: {
        primaryUnit: string;
        secondaryUnit: string;
        primaryUnitValue: string;
        numerator: string;
        multiplyDivide: string;
        secondaryUnitValue: string;
    };
    costInformation: {
        costCenter: string;
        costingMethod: string;
        standardCost: string;
    };
    otherConfigurations: {
        qcRequired: boolean;
        allowNegativeStockBalance: boolean;
        batchRequired: boolean;
        manufacturingDateRequired: boolean;
        expiryDateRequired: boolean;
        expiryReminderDays: number;
    };
    images: ImageData[];
    thumbnailId: string | null;
    tradingFormulas: TradingFormula[];
    priceInformation: {
        purchaseRate: string;
        retailRate: string;
        wholesaleRate: string;
        profitPercentage: string;
    };
}

const StaticAndDynamicForm: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const [formSchema, setFormSchema] = useState(staticFormSchema);
    const [formData, setFormData] = useState<FormData>({
        productName: "",
        categoryHierarchy: "",
        productCode: "",
        stockCategory: [],
        stockEffect: true,
        taxInformation: {
            gstCategory: "TAXABLE",
            typeOfSupply: "GOODS",
            hsnCode: "",
            gstRate: "",
            tdsApplicable: false,
            tdsNatureOfPayment: "",
            tcsApplicable: false,
            tcsNatureOfPayment: "206C",
        },
        unitInformation: {
            primaryUnit: "",
            secondaryUnit: "",
            primaryUnitValue: "",
            numerator: "",
            multiplyDivide: "Divide",
            secondaryUnitValue: "",
        },
        costInformation: {
            costCenter: "",
            costingMethod: "FIFO",
            standardCost: "",
        },
        otherConfigurations: {
            qcRequired: false,
            allowNegativeStockBalance: false,
            batchRequired: false,
            manufacturingDateRequired: false,
            expiryDateRequired: false,
            expiryReminderDays: 0,
        },
        images: [],
        thumbnailId: null,
        tradingFormulas: [],
        priceInformation: {
            purchaseRate: "",
            retailRate: "",
            wholesaleRate: "",
            profitPercentage: "",
        },
    });
    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
    const [touched, setTouched] = useState<Partial<Record<string, boolean>>>({});
    const [customFormulas, setCustomFormulas] = useState<
        { label: string; value: string }[]
    >([]);
    const [newFormulaName, setNewFormulaName] = useState("");
    const [newFormulaValue, setNewFormulaValue] = useState("");
    const [isEditing, setIsEditing] = useState(false);
    const [editIndex, setEditIndex] = useState<number | null>(null);

    // Validation patterns for specific fields
    const validationPatterns: Record<string, { pattern: RegExp; message: string }> = {
        productName: {
            pattern: /^[a-zA-Z0-9\s]{1,50}$/,
            message: "Product Name must be 1-50 characters long and contain only letters, numbers, and spaces",
        },
        productCode: {
            pattern: /^[a-zA-Z0-9\s]*$/,
            message: "Product Code must contain only letters, numbers, and spaces",
        },
        "taxInformation.hsnCode": {
            pattern: /^[a-zA-Z0-9\s]{1,8}$/,
            message: "HSN Code must be 1-8 characters long and contain only letters, numbers, and spaces",
        },
        "unitInformation.primaryUnitValue": {
            pattern: /^\d*\.?\d*$/,
            message: "Primary Unit Value must be a number",
        },
        "unitInformation.numerator": {
            pattern: /^\d*\.?\d*$/,
            message: "Numerator must be a number",
        },
        "unitInformation.secondaryUnitValue": {
            pattern: /^\d*\.?\d*$/,
            message: "Secondary Unit Value must be a number",
        },
        "costInformation.standardCost": {
            pattern: /^\d*\.?\d*$/,
            message: "Standard Cost must be a number",
        },
        "priceInformation.purchaseRate": {
            pattern: /^\d*\.?\d*$/,
            message: "Purchase Rate must be a number",
        },
        "priceInformation.retailRate": {
            pattern: /^\d*\.?\d*$/,
            message: "Retail Rate must be a number",
        },
        "priceInformation.wholesaleRate": {
            pattern: /^\d*\.?\d*$/,
            message: "Wholesale Rate must be a number",
        },
        "priceInformation.profitPercentage": {
            pattern: /^\d*\.?\d*$/,
            message: "Profit Percentage must be a number",
        },
    };

    // Load draft data from local storage on component mount
    useEffect(() => {
        const fetchDraftData = async () => {
            try {
                const draftData = localStorage.getItem("productDraftData");
                if (draftData) {
                    const parsedData = JSON.parse(draftData);
                    setFormData((prev) => ({
                        ...prev,
                        ...parsedData,
                        images: [],
                        thumbnailId: null,
                    }));
                }
            } catch (error) {
                console.error("Error fetching draft data:", error);
            }
        };

        fetchDraftData();
    }, []);

    // Get active tab from URL query parameter, default to "Tax Information"
    const activeTab = searchParams.get("productDetailsTab") || "Tax Information";

    const tabs = [
        {label: "Tax Information", active: activeTab === "Tax Information"},
        {label: "Unit Information", active: activeTab === "Unit Information"},
        {label: "Cost Information", active: activeTab === "Cost Information"},
        {label: "Other Configurations", active: activeTab === "Other Configurations"},
        {label: "Image Setup", active: activeTab === "Image Setup"},
        {label: "Inventory Configuration", active: activeTab === "Inventory Configuration"},
        {label: "Trading Configuration", active: activeTab === "Trading Configuration"},
        {label: "Price Setup", active: activeTab === "Price Setup"},
    ];

    const stockCategories = [
        {value: "FINISHED_GOODS", label: "Finished Goods"},
        {value: "SEMI_FINISHED_GOODS", label: "Semi Finished Goods"},
        {value: "RAW_MATERIAL", label: "Raw Material"},
        {value: "CONSUMABLES", label: "Consumables"},
        {value: "TRADING_GOODS", label: "Trading Goods"},
        {value: "CAPITAL_GOODS_FIXED_ASSETS", label: "Capital Goods / Fixed Assets"},
    ];

    const gstCategories = [
        {value: "TAXABLE", label: "Taxable"},
        {value: "EXEMPT", label: "Exempt"},
        {value: "ZERO_RATED", label: "Zero Rated"},
        {value: "NON_GST", label: "Non GST"},
    ];

    const supplyTypes = [
        {value: "SERVICE", label: "Service"},
        {value: "GOODS", label: "Goods"},
        {value: "CAPITAL_GOODS", label: "Capital Goods"},
    ];

    const tdsNatureOfPayments = [
        {value: "194J", label: "194J - Professional Fees"},
        {value: "194C", label: "194C - Contractor Payment"},
        {value: "194H", label: "194H - Commission"},
        {value: "194I", label: "194I - Rent"},
    ];

    const tcsNatureOfPayments = [
        {value: "206C", label: "206C"},
    ];

    const unitOptions = [
        {value: "PCS", label: "Pieces"},
        {value: "KGS", label: "Kilograms"},
        {value: "NOS", label: "Numbers"},
        {value: "MTR", label: "Meters"},
        {value: "BOX", label: "Box"},
    ];

    const costingMethods = [
        {value: "FIFO", label: "FIFO"},
        {value: "Average", label: "Average"},
    ];

    const multiplyDivideOptions = [
        {value: "Multiply", label: "Multiply"},
        {value: "Divide", label: "Divide"},
    ];

    const operators = ["+", "-", "x", "/", "%", "(", ")", "="];
    const attributes = ["Height", "Length", "Width", "Cost", "Selling-Price"];

    const validateField = (name: string, value: any): string | undefined => {
        // Required field validation
        switch (name) {
            case "productName":
                if (!value || value.trim() === "") {
                    return "Product Name is required";
                }
                break;
            case "stockCategory":
                if (!value || value.length === 0) {
                    return "Stock Category is required";
                }
                break;
            case "stockEffect":
                if (value === undefined) {
                    return "Stock Effect is required";
                }
                break;
            case "taxInformation.gstCategory":
                if (!value || value.trim() === "") {
                    return "GST Category is required";
                }
                break;
            case "taxInformation.typeOfSupply":
                if (!value || value.trim() === "") {
                    return "Type of Supply is required";
                }
                break;
            case "taxInformation.hsnCode":
                if (
                    (formData.taxInformation.gstCategory === "TAXABLE" ||
                        formData.taxInformation.gstCategory === "ZERO_RATED") &&
                    (!value || value.trim() === "")
                ) {
                    return "HSN Code is required for Taxable or Zero Rated GST Category";
                }
                break;
            case "taxInformation.gstRate":
                if (
                    (formData.taxInformation.gstCategory === "TAXABLE" ||
                        formData.taxInformation.gstCategory === "ZERO_RATED") &&
                    (!value || value.trim() === "")
                ) {
                    return "GST Rate is required for Taxable or Zero Rated GST Category";
                }
                break;
            case "unitInformation.primaryUnit":
                if (!value || value.trim() === "") {
                    return "Primary Unit is required";
                }
                break;
            case "unitInformation.numerator":
                if (formData.unitInformation.primaryUnitValue && (!value || value.trim() === "")) {
                    return "Numerator is required when Primary Unit Value is entered";
                }
                break;
            case "unitInformation.multiplyDivide":
                if (formData.unitInformation.primaryUnitValue && (!value || value.trim() === "")) {
                    return "Multiply/Divide is required when Primary Unit Value is entered";
                }
                break;
            case "unitInformation.secondaryUnitValue":
                if (formData.unitInformation.primaryUnitValue && (!value || value.trim() === "")) {
                    return "Secondary Unit Value is required when Primary Unit Value is entered";
                }
                break;
            case "costInformation.costingMethod":
                if (!value || value.trim() === "") {
                    return "Costing Method is required";
                }
                break;
            case "otherConfigurations.expiryReminderDays":
                if (formData.otherConfigurations.expiryDateRequired && value === undefined) {
                    return "Expiry Reminder Days is required when Expiry Date is required";
                }
                break;
            case "priceInformation.wholesaleRate":
                if (
                    value &&
                    formData.priceInformation.retailRate &&
                    parseFloat(value) > parseFloat(formData.priceInformation.retailRate)
                ) {
                    return "Wholesale Rate must be less than or equal to Retail Rate";
                }
                break;
        }

        // Pattern validation
        if (validationPatterns[name] && typeof value === "string") {
            if (value && !validationPatterns[name].pattern.test(value)) {
                return validationPatterns[name].message;
            }
        }

        return undefined;
    };

    const isFormValid = useMemo(() => {
        const requiredFields = [
            "productName",
            "stockCategory",
            "stockEffect",
            "taxInformation.gstCategory",
            "taxInformation.typeOfSupply",
            "taxInformation.hsnCode",
            "taxInformation.gstRate",
            "unitInformation.primaryUnit",
            "unitInformation.numerator",
            "unitInformation.multiplyDivide",
            "unitInformation.secondaryUnitValue",
            "costInformation.costingMethod",
            "otherConfigurations.expiryReminderDays",
            "priceInformation.wholesaleRate",
        ];
        const newErrors: Partial<Record<string, string>> = {};
        requiredFields.forEach((field) => {
            if (touched[field]) {
                const value = field.includes(".")
                    ? field.split(".").reduce((obj, key) => obj[key], formData as any)
                    : formData[field as keyof FormData];
                newErrors[field] = validateField(field, value);
            }
        });
        setErrors(newErrors);
        return !Object.values(newErrors).some((error) => error);
    }, [formData, touched]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement> | {
            target: { name: string; value: any }
        }
    ) => {
        const {name, value} = e.target;

        // Mark field as touched
        setTouched((prev) => ({...prev, [name]: true}));

        if (name.includes(".")) {
            const [section, subKey, subField] = name.split(".");
            if (section === "taxInformation") {
                setFormData((prev) => ({
                    ...prev,
                    taxInformation: {
                        ...prev.taxInformation,
                        [subKey]: subField
                            ? {
                                ...prev.taxInformation[subKey as keyof typeof prev.taxInformation],
                                [subField]: value,
                            }
                            : value,
                    },
                }));
                if (touched[`${section}.${subKey}${subField ? `.${subField}` : ""}`]) {
                    setErrors((prev) => ({
                        ...prev,
                        [`${section}.${subKey}${subField ? `.${subField}` : ""}`]: validateField(
                            `${section}.${subKey}${subField ? `.${subField}` : ""}`,
                            value
                        ),
                    }));
                }
            } else if (section === "unitInformation") {
                setFormData((prev) => ({
                    ...prev,
                    unitInformation: {
                        ...prev.unitInformation,
                        [subKey]: value,
                    },
                }));
                if (touched[`${section}.${subKey}`]) {
                    setErrors((prev) => ({
                        ...prev,
                        [`${section}.${subKey}`]: validateField(`${section}.${subKey}`, value),
                    }));
                }
            } else if (section === "costInformation") {
                setFormData((prev) => ({
                    ...prev,
                    costInformation: {
                        ...prev.costInformation,
                        [subKey]: value,
                    },
                }));
                if (touched[`${section}.${subKey}`]) {
                    setErrors((prev) => ({
                        ...prev,
                        [`${section}.${subKey}`]: validateField(`${section}.${subKey}`, value),
                    }));
                }
            } else if (section === "otherConfigurations") {
                setFormData((prev) => ({
                    ...prev,
                    otherConfigurations: {
                        ...prev.otherConfigurations,
                        [subKey]: value,
                    },
                }));
                if (touched[`${section}.${subKey}`]) {
                    setErrors((prev) => ({
                        ...prev,
                        [`${section}.${subKey}`]: validateField(`${section}.${subKey}`, value),
                    }));
                }
            } else if (section === "priceInformation") {
                setFormData((prev) => ({
                    ...prev,
                    priceInformation: {
                        ...prev.priceInformation,
                        [subKey]: value,
                    },
                }));
                if (touched[`${section}.${subKey}`]) {
                    setErrors((prev) => ({
                        ...prev,
                        [`${section}.${subKey}`]: validateField(`${section}.${subKey}`, value),
                    }));
                }
            }
        } else {
            setFormData((prev) => ({...prev, [name]: value}));
            if (touched[name]) {
                setErrors((prev) => ({
                    ...prev,
                    [name]: validateField(name, value),
                }));
            }
        }
    };

    const handleImageSelect = (id: string, file: File) => {
        const allowedTypes = ["image/jpeg", "image/png"];
        const maxSize = 5 * 1024 * 1024; // 5MB
        if (!allowedTypes.includes(file.type)) {
            return;
        }
        if (file.size > maxSize) {
            return;
        }
        setFormData((prev) => {
            const existingImages = prev.images.filter((img) => img.id !== id);
            const newImages = [...existingImages, {id, file}];
            return {
                ...prev,
                images: newImages.length <= 3 ? newImages : prev.images,
                thumbnailId:
                    prev.thumbnailId || (newImages.length === 1 ? id : prev.thumbnailId),
            };
        });
    };

    const handleThumbnailSelect = (id: string) => {
        setFormData((prev) => ({
            ...prev,
            thumbnailId: id,
        }));
    };

    const handleTabChange = (label: string) => {
        setSearchParams({productDetailsTab: label});
    };

    const handleSubmit = async (e: React.FormEvent, isDraft: boolean = false) => {
        e.preventDefault();
        const newErrors: Partial<Record<string, string>> = {};
        const requiredFields = [
            "productName",
            "stockCategory",
            "stockEffect",
            "taxInformation.gstCategory",
            "taxInformation.typeOfSupply",
            "taxInformation.hsnCode",
            "taxInformation.gstRate",
            "unitInformation.primaryUnit",
            "unitInformation.numerator",
            "unitInformation.multiplyDivide",
            "unitInformation.secondaryUnitValue",
            "costInformation.costingMethod",
            "otherConfigurations.expiryReminderDays",
            "priceInformation.wholesaleRate",
        ];

        requiredFields.forEach((field) => {
            if (touched[field]) {
                const value = field.includes(".")
                    ? field.split(".").reduce((obj, key) => obj[key], formData as any)
                    : formData[field as keyof FormData];
                newErrors[field] = validateField(field, value);
            }
        });

        setErrors(newErrors);

        if (!isDraft && Object.values(newErrors).some((error) => error)) {
            return;
        }

        // Log form data when saving draft
        if (isDraft) {
            // Log Primary Information (first component)
            console.log("Primary Information:", {
                productName: formData.productName,
                categoryHierarchy: formData.categoryHierarchy,
                productCode: formData.productCode,
                stockEffect: formData.stockEffect,
                stockCategory: formData.stockCategory
            });

            // Log Product Details (second component)
            console.log("Product Details:", {
                taxInformation: formData.taxInformation,
                unitInformation: formData.unitInformation,
                costInformation: formData.costInformation,
                otherConfigurations: formData.otherConfigurations,
                priceInformation: formData.priceInformation,
                images: formData.images,
                tradingFormulas: formData.tradingFormulas
            });

            // Log Dynamic Sections data
            console.log("Dynamic Sections:", formSchema);
        }

        const submitData = new FormData();
        submitData.append("productName", formData.productName);
        submitData.append("categoryHierarchy", formData.categoryHierarchy);
        submitData.append("productCode", formData.productCode);
        submitData.append("stockCategory", JSON.stringify(formData.stockCategory));
        submitData.append("stockEffect", formData.stockEffect.toString());
        submitData.append("taxInformation", JSON.stringify(formData.taxInformation));
        submitData.append("unitInformation", JSON.stringify(formData.unitInformation));
        submitData.append("costInformation", JSON.stringify(formData.costInformation));
        submitData.append("otherConfigurations", JSON.stringify(formData.otherConfigurations));
        submitData.append("priceInformation", JSON.stringify(formData.priceInformation));
        submitData.append("status", isDraft ? "DRAFT" : "ACTIVE");

        const productImages = formData.images.map((image) => ({
            id: image.id,
            fileName: image.file.name,
            thumbnail: image.id === formData.thumbnailId,
        }));
        submitData.append("productImages", JSON.stringify(productImages));

        formData.images.forEach((image) => {
            submitData.append(image.id, image.file);
        });

        submitData.append("tradingFormulas", JSON.stringify(formData.tradingFormulas));

        try {
            const submitDataObject = Object.fromEntries(submitData);
            console.log("submitData", submitDataObject);

            const storageKey = isDraft ? "productDraftData" : "productSubmittedData";
            localStorage.setItem(
                storageKey,
                JSON.stringify({
                    ...formData,
                    images: productImages,
                })
            );

        } catch (error) {
            console.error("Error saving product:", error);
        }
    };

    const handleAddFormula = (formulaIds: string[]) => {
        const newFormulas = formulaIds
            .map((id) => {
                const formula = [...customFormulas].find((f) => f.value === id);
                return formula ? {id: formula.value, name: formula.label} : null;
            })
            .filter((f): f is TradingFormula => f !== null)
            .filter(
                (f) => !formData.tradingFormulas.some((existing) => existing.id === f.id)
            );

        setFormData((prev) => ({
            ...prev,
            tradingFormulas: [...prev.tradingFormulas, ...newFormulas],
        }));
    };

    const isLastTokenOperator = (formula: string) => {
        const trimmed = formula.trim();
        if (!trimmed) return false;
        const lastToken = trimmed.split(/\s+/).pop();
        return operators.includes(lastToken || "");
    };

    const isLastTokenAttribute = (formula: string) => {
        const trimmed = formula.trim();
        if (!trimmed) return false;
        const lastToken = trimmed.split(/\s+/).pop();
        return attributes.includes(lastToken || "");
    };

    const handleAddToFormula = (item: string) => {
        if (operators.includes(item)) {
            if (isLastTokenOperator(newFormulaValue)) {
                return;
            }
        } else if (attributes.includes(item)) {
            if (isLastTokenAttribute(newFormulaValue)) {
                return;
            }
        }

        setNewFormulaValue((prev) => (prev ? `${prev} ${item}` : item));
    };

    const handleDeselectFormula = (index: number) => {
        setFormData((prev) => ({
            ...prev,
            tradingFormulas: prev.tradingFormulas.filter((_, i) => i !== index),
        }));
    };

    const renderFormulaPreview = (formula: string) => {
        if (!formula) return null;
        const tokens = formula.split(/\s+/);
        return tokens.map((token, index) => {
            const isAttribute = attributes.includes(token);
            return (
                <span
                    key={index}
                    className={isAttribute ? styles.formulaChip : styles.formulaOperator}
                >
          {token}
        </span>
            );
        });
    };

    const renderCustomSections = () => {
        return formSchema.sections.map(section => (
            <div key={section.id} className={styles.userProfileFormSection}>
                <div className={styles.sectionHeader}>
                    <h3>{section.title}</h3>
                </div>
                <div
                    className={styles.fieldsContainer}
                    style={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${section.layout.columnCount}, 1fr)`,
                        gap: "16px",
                    }}
                >
                    {section.fields.map((field) => {
                        const span = Number(field.layout?.columnCount);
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
                                <DndProvider backend={HTML5Backend}>
                                    <OTPProvider>
                                        <FormProvider schema={formSchema} onSubmit={() => {
                                        }} entityType={'none'}
                                                      initialData={{}}>
                                            <DynamicField field={field} schema={formSchema}></DynamicField>
                                        </FormProvider>
                                    </OTPProvider>
                                </DndProvider>
                            </div>
                        );
                    })}
                </div>
            </div>
        ));
    };
    const navigate = useNavigate()

    return (
        <div className={styles.formContainer}>
            <div className={styles.formContent}>
                <form onSubmit={(e) => handleSubmit(e, false)}>
                    {(
                        <>
                            <Button
                                variant="secondary"
                                onClick={() => {
                                    navigate('/static-designer-form')
                                }}
                                className={styles.addSectionButton}
                            >
                                Designer View
                            </Button>
                            <div className={styles.userProfileFormSection}>
                                <div className={styles.sectionHeader}>
                                    <h3>Primary Information</h3>
                                </div>
                                <div
                                    className={styles.fieldsContainer}
                                    style={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(3, 1fr)",
                                        gap: "16px",
                                    }}
                                >
                                    <div>
                                        <Input
                                            label="Product Name"
                                            name="productName"
                                            value={formData.productName}
                                            onChange={handleChange}
                                            placeholder="Enter product name"
                                            required
                                            errorMessage={touched.productName ? errors.productName : undefined}
                                            autoFocus={true}
                                        />
                                    </div>
                                    <div>
                                        <SearchableSelectInput
                                            label="Category Hierarchy"
                                            options={[] /* To be populated from master data */}
                                            value={formData.categoryHierarchy}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "categoryHierarchy", value},
                                                })
                                            }
                                            placeholder="Select or create category"
                                            required
                                            errorMessage={touched.categoryHierarchy ? errors.categoryHierarchy : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Product Code"
                                            name="productCode"
                                            value={formData.productCode}
                                            onChange={handleChange}
                                            placeholder="Enter product code"
                                            errorMessage={touched.productCode ? errors.productCode : undefined}
                                        />
                                    </div>
                                    <div>
                                        <ToggleSwitch
                                            value={formData.stockEffect}
                                            trueLabel="Yes"
                                            falseLabel="No"
                                            onChange={() =>
                                                handleChange({
                                                    target: {
                                                        name: "stockEffect",
                                                        value: !formData.stockEffect,
                                                    },
                                                })
                                            }
                                            label="Stock Effect"
                                            required
                                        />
                                    </div>
                                    <div style={{gridColumn: "span 3"}}>
                                        <SearchableMultiSelectInput
                                            label="Stock Category"
                                            options={stockCategories}
                                            value={formData.stockCategory}
                                            onChange={(value) =>
                                                handleChange({target: {name: "stockCategory", value}})
                                            }
                                            placeholder="Select stock categories"
                                            required
                                            errorMessage={touched.stockCategory ? errors.stockCategory : undefined}
                                        />
                                    </div>
                                </div>
                            </div>

                        </>
                    )}

                    <div className={styles.userProfileFormSection}>
                        <div className={styles.sectionHeader}>
                            <h3>Product Details</h3>
                        </div>
                        <Tabs
                            tabs={tabs}
                            paramKey="productDetailsTab"
                            onTabChange={handleTabChange}
                        />
                        <div
                            className={styles.fieldsContainer}
                            style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(3, 1fr)",
                                gap: "16px",
                            }}
                        >
                            {activeTab === "Tax Information" && (
                                <>
                                    <div>
                                        <SelectInput
                                            label="GST Category"
                                            options={gstCategories}
                                            value={formData.taxInformation.gstCategory}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "taxInformation.gstCategory", value},
                                                })
                                            }
                                            placeholder="Select GST category"
                                            required
                                            errorMessage={touched["taxInformation.gstCategory"] ? errors["taxInformation.gstCategory"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <SelectInput
                                            label="Type of Supply"
                                            options={supplyTypes}
                                            value={formData.taxInformation.typeOfSupply}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "taxInformation.typeOfSupply", value},
                                                })
                                            }
                                            placeholder="Select supply type"
                                            required
                                            errorMessage={touched["taxInformation.typeOfSupply"] ? errors["taxInformation.typeOfSupply"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="HSN Code"
                                            name="taxInformation.hsnCode"
                                            value={formData.taxInformation.hsnCode}
                                            onChange={handleChange}
                                            placeholder="Enter HSN code"
                                            required={
                                                formData.taxInformation.gstCategory === "TAXABLE" ||
                                                formData.taxInformation.gstCategory === "ZERO_RATED"
                                            }
                                            errorMessage={touched["taxInformation.hsnCode"] ? errors["taxInformation.hsnCode"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <SelectInput
                                            label="GST Rate"
                                            options={[] /* To be populated based on HSN code */}
                                            value={formData.taxInformation.gstRate}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "taxInformation.gstRate", value},
                                                })
                                            }
                                            placeholder="Select GST rate"
                                            required={
                                                formData.taxInformation.gstCategory === "TAXABLE" ||
                                                formData.taxInformation.gstCategory === "ZERO_RATED"
                                            }
                                            errorMessage={touched["taxInformation.gstRate"] ? errors["taxInformation.gstRate"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <ToggleSwitch
                                            value={formData.taxInformation.tdsApplicable}
                                            trueLabel="Yes"
                                            falseLabel="No"
                                            onChange={() =>
                                                handleChange({
                                                    target: {
                                                        name: "taxInformation.tdsApplicable",
                                                        value: !formData.taxInformation.tdsApplicable,
                                                    },
                                                })
                                            }
                                            label="TDS Applicable"
                                        />
                                    </div>
                                    {formData.taxInformation.tdsApplicable && (
                                        <div>
                                            <SelectInput
                                                label="Nature of Payment (TDS)"
                                                name="taxInformation.tdsNatureOfPayment"
                                                options={tdsNatureOfPayments}
                                                value={formData.taxInformation.tdsNatureOfPayment}
                                                onChange={(value) =>
                                                    handleChange({
                                                        target: {
                                                            name: "taxInformation.tdsNatureOfPayment",
                                                            value,
                                                        },
                                                    })
                                                }
                                                placeholder="Select nature of payment for TDS"
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <ToggleSwitch
                                            value={formData.taxInformation.tcsApplicable}
                                            trueLabel="Yes"
                                            falseLabel="No"
                                            onChange={() =>
                                                handleChange({
                                                    target: {
                                                        name: "taxInformation.tcsApplicable",
                                                        value: !formData.taxInformation.tcsApplicable,
                                                    },
                                                })
                                            }
                                            label="TCS Applicable"
                                        />
                                    </div>
                                    {formData.taxInformation.tcsApplicable && (
                                        <div>
                                            <SelectInput
                                                label="Nature of Payment (TCS)"
                                                name="taxInformation.tcsNatureOfPayment"
                                                options={tcsNatureOfPayments}
                                                value={formData.taxInformation.tcsNatureOfPayment}
                                                onChange={(value) =>
                                                    handleChange({
                                                        target: {
                                                            name: "taxInformation.tcsNatureOfPayment",
                                                            value,
                                                        },
                                                    })
                                                }
                                                placeholder="Select nature of payment for TCS"
                                            />
                                        </div>
                                    )}
                                </>
                            )}
                            {activeTab === "Unit Information" && (
                                <>
                                    <div>
                                        <SearchableSelectInput
                                            label="Primary Unit"
                                            options={unitOptions}
                                            value={formData.unitInformation.primaryUnit}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "unitInformation.primaryUnit", value},
                                                })
                                            }
                                            placeholder="Select primary unit"
                                            required
                                            errorMessage={touched["unitInformation.primaryUnit"] ? errors["unitInformation.primaryUnit"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <SearchableSelectInput
                                            label="Secondary Unit"
                                            options={unitOptions}
                                            value={formData.unitInformation.secondaryUnit}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "unitInformation.secondaryUnit", value},
                                                })
                                            }
                                            placeholder="Select secondary unit"
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Primary Unit Value"
                                            name="unitInformation.primaryUnitValue"
                                            type="number"
                                            value={formData.unitInformation.primaryUnitValue}
                                            onChange={handleChange}
                                            placeholder="Enter primary unit value"
                                            errorMessage={touched["unitInformation.primaryUnitValue"] ? errors["unitInformation.primaryUnitValue"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Numerator"
                                            name="unitInformation.numerator"
                                            type="number"
                                            value={formData.unitInformation.numerator}
                                            onChange={handleChange}
                                            placeholder="Enter numerator"
                                            required={!!formData.unitInformation.primaryUnitValue}
                                            errorMessage={touched["unitInformation.numerator"] ? errors["unitInformation.numerator"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <SelectInput
                                            label="Multiply/Divide"
                                            options={multiplyDivideOptions}
                                            value={formData.unitInformation.multiplyDivide}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "unitInformation.multiplyDivide", value},
                                                })
                                            }
                                            placeholder="Select multiply or divide"
                                            required={!!formData.unitInformation.primaryUnitValue}
                                            errorMessage={touched["unitInformation.multiplyDivide"] ? errors["unitInformation.multiplyDivide"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Secondary Unit Value"
                                            name="unitInformation.secondaryUnitValue"
                                            type="number"
                                            value={formData.unitInformation.secondaryUnitValue}
                                            onChange={handleChange}
                                            placeholder="Enter secondary unit value"
                                            required={!!formData.unitInformation.primaryUnitValue}
                                            errorMessage={touched["unitInformation.secondaryUnitValue"] ? errors["unitInformation.secondaryUnitValue"] : undefined}
                                        />
                                    </div>
                                </>
                            )}
                            {activeTab === "Cost Information" && (
                                <>
                                    <div>
                                        <SearchableSelectInput
                                            label="Cost Center"
                                            options={[] /* To be populated from master data */}
                                            value={formData.costInformation.costCenter}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "costInformation.costCenter", value},
                                                })
                                            }
                                            placeholder="Select cost center"
                                        />
                                    </div>
                                    <div>
                                        <SelectInput
                                            label="Costing Method"
                                            options={costingMethods}
                                            value={formData.costInformation.costingMethod}
                                            onChange={(value) =>
                                                handleChange({
                                                    target: {name: "costInformation.costingMethod", value},
                                                })
                                            }
                                            placeholder="Select costing method"
                                            required
                                            errorMessage={touched["costInformation.costingMethod"] ? errors["costInformation.costingMethod"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Standard Cost"
                                            name="costInformation.standardCost"
                                            type="number"
                                            value={formData.costInformation.standardCost}
                                            onChange={handleChange}
                                            placeholder="Enter standard cost"
                                            errorMessage={touched["costInformation.standardCost"] ? errors["costInformation.standardCost"] : undefined}
                                        />
                                    </div>
                                </>
                            )}
                            {activeTab === "Other Configurations" && (
                                <>
                                    <ToggleSwitch
                                        value={formData.otherConfigurations.qcRequired}
                                        trueLabel="Yes"
                                        falseLabel="No"
                                        onChange={() =>
                                            handleChange({
                                                target: {
                                                    name: "otherConfigurations.qcRequired",
                                                    value: !formData.otherConfigurations.qcRequired,
                                                },
                                            })
                                        }
                                        label="QC Required"
                                    />
                                    <ToggleSwitch
                                        value={formData.otherConfigurations.allowNegativeStockBalance}
                                        trueLabel="Yes"
                                        falseLabel="No"
                                        onChange={() =>
                                            handleChange({
                                                target: {
                                                    name: "otherConfigurations.allowNegativeStockBalance",
                                                    value: !formData.otherConfigurations.allowNegativeStockBalance,
                                                },
                                            })
                                        }
                                        label="Allow Negative Stock Balance"
                                    />
                                    <ToggleSwitch
                                        value={formData.otherConfigurations.batchRequired}
                                        trueLabel="Yes"
                                        falseLabel="No"
                                        onChange={() =>
                                            handleChange({
                                                target: {
                                                    name: "otherConfigurations.batchRequired",
                                                    value: !formData.otherConfigurations.batchRequired,
                                                },
                                            })
                                        }
                                        label="Batch Required"
                                    />
                                    <ToggleSwitch
                                        value={formData.otherConfigurations.manufacturingDateRequired}
                                        trueLabel="Yes"
                                        falseLabel="No"
                                        onChange={() =>
                                            handleChange({
                                                target: {
                                                    name: "otherConfigurations.manufacturingDateRequired",
                                                    value: !formData.otherConfigurations.manufacturingDateRequired,
                                                },
                                            })
                                        }
                                        label="Manufacturing Date Required"
                                    />
                                    <ToggleSwitch
                                        value={formData.otherConfigurations.expiryDateRequired}
                                        trueLabel="Yes"
                                        falseLabel="No"
                                        onChange={() =>
                                            handleChange({
                                                target: {
                                                    name: "otherConfigurations.expiryDateRequired",
                                                    value: !formData.otherConfigurations.expiryDateRequired,
                                                },
                                            })
                                        }
                                        label="Expiry Date Required"
                                    />
                                    <NumberStepper
                                        value={formData.otherConfigurations.expiryReminderDays}
                                        onChange={(value) =>
                                            handleChange({
                                                target: {
                                                    name: "otherConfigurations.expiryReminderDays",
                                                    value,
                                                },
                                            })
                                        }
                                        min={0}
                                        max={365}
                                        step={1}
                                        label="Expiry Reminder Days"
                                        required={formData.otherConfigurations.expiryDateRequired}
                                        errorMessage={touched["otherConfigurations.expiryReminderDays"] ? errors["otherConfigurations.expiryReminderDays"] : undefined}
                                    />
                                </>
                            )}
                            {activeTab === "Image Setup" && (
                                <div style={{gridColumn: "span 3"}}>
                                    <h4 className={styles.imageSetupLabel}>
                                        The Thumbnail will serve as the primary representation of the product
                                    </h4>
                                    <div
                                        style={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(5, 1fr)",
                                            gap: "16px",
                                        }}
                                    >
                                        {Array.from({length: 3}, (_, index) => {
                                            const id = `image-${index}`;
                                            const image = formData.images.find((img) => img.id === id);
                                            return (
                                                <ImageUploader
                                                    key={id}
                                                    id={id}
                                                    image={image?.file}
                                                    isThumbnail={formData.thumbnailId === id}
                                                    onImageSelect={handleImageSelect}
                                                    onThumbnailSelect={handleThumbnailSelect}
                                                />
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                            {activeTab === "Trading Configuration" && (
                                <>
                                    <div className={styles.formulaSidebar}>
                                        <label className={styles.fieldLabel}>Formula</label>
                                        <SearchableMultiSelectInput
                                            placeholder="Search and add formulas"
                                            options={customFormulas}
                                            value={formData.tradingFormulas.map((f) => f.id)}
                                            onChange={handleAddFormula}
                                        />
                                        {formData.tradingFormulas.length > 0 && (
                                            <div className={styles.formulaList}>
                                                <p className={styles.formulaListTitle}>Formulas Added</p>
                                                {formData.tradingFormulas.map((formula, index) => (
                                                    <div key={index} className={styles.formulaCard}>
                                                        <div>
                                                            <strong>{formula.name}</strong>
                                                            <p>
                                                                {customFormulas.find((f) => f.value === formula.id)?.value ||
                                                                    formula.name}
                                                            </p>
                                                        </div>
                                                        <div className={styles.actionIcons}>
                                                            <button
                                                                onClick={() => {
                                                                    const customFormula = customFormulas.find(
                                                                        (f) => f.value === formula.id
                                                                    );
                                                                    if (customFormula) {
                                                                        setNewFormulaName(customFormula.label);
                                                                        setNewFormulaValue(customFormula.value);
                                                                        setEditIndex(customFormulas.indexOf(customFormula));
                                                                        setIsEditing(true);
                                                                    }
                                                                }}
                                                                className={styles.iconButton}
                                                                title="Edit"
                                                            >
                                                                ✏️
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeselectFormula(index)}
                                                                className={styles.iconButton}
                                                                title="Deselect"
                                                            >
                                                                ❌
                                                            </button>
                                                            <button
                                                                onClick={() => {
                                                                    setFormData((prev) => ({
                                                                        ...prev,
                                                                        tradingFormulas: prev.tradingFormulas.filter(
                                                                            (_, i) => i !== index
                                                                        ),
                                                                    }));
                                                                    const customFormulaIndex = customFormulas.findIndex(
                                                                        (f) => f.value === formula.id
                                                                    );
                                                                    if (customFormulaIndex !== -1) {
                                                                        const updated = customFormulas.filter(
                                                                            (_, i) => i !== customFormulaIndex
                                                                        );
                                                                        setCustomFormulas(updated);
                                                                        if (editIndex === customFormulaIndex) {
                                                                            setNewFormulaName("");
                                                                            setNewFormulaValue("");
                                                                            setIsEditing(false);
                                                                            setEditIndex(null);
                                                                        }
                                                                    }
                                                                }}
                                                                className={styles.iconButton}
                                                                title="Delete"
                                                            >
                                                                🗑️
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <div className={styles.formulaBuilder}>
                                        <label className={styles.fieldLabel}>Name of the formula</label>
                                        <Input
                                            placeholder="Enter formula name"
                                            value={newFormulaName}
                                            onChange={(e) => setNewFormulaName(e.target.value)}
                                        />
                                        <div className={styles.formulaPreviewBox}>
                                            <div
                                                className={styles.preview}>{renderFormulaPreview(newFormulaValue)}</div>
                                        </div>
                                        <div
                                            style={{
                                                marginTop: "12px",
                                                display: "flex",
                                                gap: "8px",
                                                justifyContent: "flex-end",
                                            }}
                                        >
                                            <Button
                                                variant="secondary"
                                                onClick={() => {
                                                    setNewFormulaName("");
                                                    setNewFormulaValue("");
                                                    setIsEditing(false);
                                                    setEditIndex(null);
                                                }}
                                            >
                                                Reset
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="primary"
                                                onClick={() => {
                                                    if (!newFormulaName.trim() || !newFormulaValue.trim()) {
                                                        return;
                                                    }
                                                    const newEntry = {
                                                        label: newFormulaName.trim(),
                                                        value: newFormulaValue.trim(),
                                                    };
                                                    if (isEditing && editIndex !== null) {
                                                        const updated = [...customFormulas];
                                                        updated[editIndex] = newEntry;
                                                        setCustomFormulas(updated);
                                                    } else {
                                                        const customId = `custom-${Date.now()}-${Math.random()
                                                            .toString(36)
                                                            .substr(2, 9)}`;
                                                        setCustomFormulas((prev) => [...prev, {
                                                            ...newEntry,
                                                            value: customId
                                                        }]);
                                                    }
                                                    setNewFormulaName("");
                                                    setNewFormulaValue("");
                                                    setEditIndex(null);
                                                    setIsEditing(false);
                                                }}
                                            >
                                                {isEditing ? "Update Formula" : "Create Formula"}
                                            </Button>
                                        </div>
                                    </div>
                                    <div className={styles.formulaAttributes}>
                                        <div className={styles.formulaAttributesWrapper}>
                                            <label className={styles.fieldLabel}>Attributes</label>
                                            <SearchableSelectInput
                                                placeholder="Search for attributes"
                                                options={attributes.map((attr) => ({
                                                    value: attr,
                                                    label: attr,
                                                }))}
                                                value={""}
                                                onChange={handleAddToFormula}
                                            />
                                            <div className={styles.tagGroup}>
                                                {attributes.map((attr) => (
                                                    <Button
                                                        key={attr}
                                                        variant="secondary"
                                                        onClick={() => handleAddToFormula(attr)}
                                                    >
                                                        {attr}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                        <div className={styles.formulaOperatorsWrapper}>
                                            <label className={styles.fieldLabel} style={{marginTop: "16px"}}>
                                                Operators
                                            </label>
                                            <div className={styles.operatorsGrid}>
                                                {operators.map((op) => (
                                                    <Button
                                                        key={op}
                                                        variant="secondary"
                                                        onClick={() => handleAddToFormula(op)}
                                                    >
                                                        {op}
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                            {activeTab === "Price Setup" && (
                                <>
                                    <div>
                                        <Input
                                            label="Purchase Rate"
                                            name="priceInformation.purchaseRate"
                                            type="number"
                                            value={formData.priceInformation.purchaseRate}
                                            onChange={handleChange}
                                            placeholder="Enter purchase rate"
                                            errorMessage={touched["priceInformation.purchaseRate"] ? errors["priceInformation.purchaseRate"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Retail Rate"
                                            name="priceInformation.retailRate"
                                            type="number"
                                            value={formData.priceInformation.retailRate}
                                            onChange={handleChange}
                                            placeholder="Enter retail rate"
                                            errorMessage={touched["priceInformation.retailRate"] ? errors["priceInformation.retailRate"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Wholesale Rate"
                                            name="priceInformation.wholesaleRate"
                                            type="number"
                                            value={formData.priceInformation.wholesaleRate}
                                            onChange={handleChange}
                                            placeholder="Enter wholesale rate"
                                            errorMessage={touched["priceInformation.wholesaleRate"] ? errors["priceInformation.wholesaleRate"] : undefined}
                                        />
                                    </div>
                                    <div>
                                        <Input
                                            label="Profit Percentage"
                                            name="priceInformation.profitPercentage"
                                            type="number"
                                            value={formData.priceInformation.profitPercentage}
                                            onChange={handleChange}
                                            placeholder="Enter profit percentage"
                                            errorMessage={touched["priceInformation.profitPercentage"] ? errors["priceInformation.profitPercentage"] : undefined}
                                        />
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    {/* Render Custom Sections */}
                    {renderCustomSections()}

                    <div className={styles.formNavigation}>
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={(e) => handleSubmit(e, true)}
                        >
                            Save as Draft
                        </Button>
                        <Button type="submit" variant="primary" disabled={!isFormValid}>
                            Save and Publish
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default StaticAndDynamicForm;
