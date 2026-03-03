import React, {useEffect, useState} from 'react';
import styles from './ProfileDetails.module.css';
import {
    Address,
    ArrowRightColored,
    Bill,
    Company,
    CreditCard,
    Phone,
    Statutory
} from '../../../../shared/utilities/assets/shared.assets.ts';
import ProfileDetailsHeader from './components/InvoiceDetailsHeader/InvoiceDetailsHeader.tsx';
import {FormSchema} from '../../../../shared/components/DynamicFormV2/index.ts';
import {getProfileImageFile, getCountries, getStates, getCities} from "../../../../shared/utilities/services/shared.service.ts";
import {base64ToFile} from "../../../../shared/utilities/functions/base64ToFile.ts";

interface DynamicFormProps {
    schema: FormSchema;
    entityType?: 'customer' | 'vendor' | 'employee' | 'branch';
    initialData?: Record<string, any>;
}

export const ProfileDetails: React.FC<DynamicFormProps> = ({schema, entityType, initialData}) => {
    const [activeSection, setActiveSection] = useState();
    const [countries, setCountries] = useState<Record<string, string>>({});
    const [states, setStates] = useState<Record<string, string>>({});
    const [cities, setCities] = useState<Record<string, string>>({});

    useEffect(() => {
        setActiveSection(schema.layout.layoutOptions[1].steps[0].id);
        // Fetch countries data
        // fetchCountries();

    }, []);

    const scrollToSection = (sectionId: any) => {
        setActiveSection(sectionId);
        const element = document.getElementById(`step-${sectionId}`);
        if (element) {
            const offset = 80;
            const elementPosition = element.getBoundingClientRect().top + window.pageYOffset;
            window.scrollTo({
                top: elementPosition - offset,
                behavior: 'smooth',
            });
        }
    };

    // Define icons for each sidebar item
    const sidebarIcons: Record<string, any> = {
        companyInfo: Company,
        contactInfo: Phone,
        primaryAddressInfo: Address,
        bankDetails: CreditCard,
        statutoryDetails: Statutory,
        creditCommissions: Bill,
    };

    const [previewUrl, setPreviewUrl] = useState<any>(null)

    const getFileApi = async (value: any) => {
        if (value) {
            try {
                const response = await getProfileImageFile(value);
                const res = response.data;
                if (res.rcode === 200) {
                    const profileFile = base64ToFile(
                        res?.rdata?.fileBase64,
                        res?.rdata?.fileName,
                        "image/jpeg"
                    );
                    setPreviewUrl(URL.createObjectURL(profileFile));
                }
            } catch (error) {
                console.log(error);
            }
        }
    };

    // Fetch countries data
    const fetchCountries = async () => {
        try {
            const response = await getCountries();
            const countriesData = response.data?.rdata || [];
            const countriesMap: Record<string, string> = {};

            countriesData.forEach((country: any) => {
                countriesMap[country.countryId] = country.countryName;
            });
            setCountries(countriesMap);
            console.log("countriesMap",countriesMap)
            if (countriesMap) {
                fetchStates(countriesMap[getFieldValue('country')]);
            }

        } catch (error) {
            console.log('Error fetching countries:', error);
        }
    };

    // Fetch states data for a specific country
    const fetchStates = async (countryId: string | number) => {
        try {
            const response = await getStates(countryId);
            const statesData = response.data?.rdata || [];
            const statesMap: Record<string, string> = {};

            statesData.forEach((state: any) => {
                statesMap[state.stateId] = state.stateName;
            });

            setStates(statesMap);
            const stateId = getFieldValue('state');
            if (stateId) {
                fetchCities(stateId);
            }
        } catch (error) {
            console.log('Error fetching states:', error);
        }
    };

    // Fetch cities data for a specific state
    const fetchCities = async (stateId: string | number) => {
        try {
            const response = await getCities(stateId);
            const citiesData = response.data?.rdata || [];
            const citiesMap: Record<string, string> = {};

            citiesData.forEach((city: any) => {
                citiesMap[city.cityId] = city.cityName;
            });

            setCities(citiesMap);
        } catch (error) {
            console.log('Error fetching cities:', error);
        }
    };


    // Helper function to get field value from initialData
    const getFieldValue = (fieldId: string) => {
        return initialData && initialData[fieldId] !== undefined ? initialData[fieldId] : '';
    };

    // Helper function to render a field based on its type
    const renderFieldValue = (field: any) => {
        const value = getFieldValue(field.id);
        if (field.type === 'FILE') {
            // getFileApi(value);
        }

        // Special handling for country, state, and city fields
        if (field.id === 'country' && value) {
            return <span className={styles.profileDetailsValue}>{countries[value] || value || '-'}</span>;
        } else if (field.id === 'state' && value) {
            return <span className={styles.profileDetailsValue}>{states[value] || value || '-'}</span>;
        } else if (field.id === 'city' && value) {
            return <span className={styles.profileDetailsValue}>{cities[value] || value || '-'}</span>;
        }

        switch (field.type) {
            case 'ATTACHMENT':
                return <img src={previewUrl} alt="logo" className={styles.profileDetailsFieldLogo}/>;
            case 'FILE':
                return <img src={previewUrl} alt="logo" className={styles.profileDetailsFieldLogo}/>;
            case 'SELECT':
            case 'TEXT':
            case 'NUMBER':
            case 'EMAIL':
            case 'TEXTAREA':
            default:
                return <span className={styles.profileDetailsValue}>{value || '-'}</span>;
        }
    };

    return (
        <div className={styles.profileDetailsContainer}>
            <ProfileDetailsHeader
                custID={initialData?.customerId || 'CUSID12345'}
                name={initialData?.nickName || initialData?.legalName || 'Customer Name'}
                customerId={initialData?.id || '12345'}
                status={{
                    label: initialData?.status || "Approved",
                    description: initialData?.statusDescription || "All the informations are accurate and no corruption present"
                }}
            />
            <div className={styles.profileDetailsContentWrapper}>
                <div className={styles.profileDetailsSidebar}>
                    {schema?.layout?.layoutOptions?.[1]?.steps?.map((step) => (
                        <React.Fragment key={step.id}>
                            <div
                                className={`${styles.profileDetailsSidebarItem} ${activeSection === step.id ? styles.active : ''}`}
                                onClick={() => scrollToSection(step.id)}
                            >
                                <div>
                                    {/*{sidebarIcons[step.id] && <img src={sidebarIcons[step.id]} alt={`${step.title} icon`} width={24} height={24} />}*/}
                                    {step.title}
                                </div>
                                <img src={ArrowRightColored} alt='right arrow icon' width={24} height={24}
                                     style={{alignSelf: ''}}/>
                            </div>
                            {activeSection !== step.id && <span className={styles.profileDetailsDivider}></span>}
                        </React.Fragment>
                    ))}
                </div>
                <div className={styles.profileDetailsContent}>
                    {schema?.layout?.layoutOptions?.[1]?.steps?.map((step) => {
                        // Find all sections for this step
                        const stepSections = step.sectionId?.map(sectionId =>
                            schema.sections.find(section => section.id === sectionId)
                        ).filter(Boolean) || [];

                        return (
                            <div key={step.id} id={`step-${step.id}`} className={styles.profileDetailsSection}>
                                {stepSections.map((section, sectionIndex) => (
                                    <div key={`${section?.id}-${sectionIndex}`}>
                                        <div className={styles.sectionHeader}>
                                            <h3>{section?.title}</h3>
                                        </div>
                                        <div className={styles.profileDetailsFields}>
                                            {section?.fields.map((field, fieldIndex) => {
                                                // Determine if field should span multiple columns
                                                const spanStyle = {};

                                                // For repeatable sections (arrays in initialData)
                                                if (initialData && Array.isArray(initialData[field.id])) {
                                                    return (
                                                        <div key={`${field.id}-${fieldIndex}`}
                                                             className={styles.profileDetailsField} style={spanStyle}>
                                                            <div className={styles.repeatableSection}>
                                                                {initialData[field.id].map((item: any, itemIndex: number) => (
                                                                    <div>
                                                                        <span
                                                                            className={styles.fieldLabel}>{`${field.label || field.title} ${itemIndex + 1}`}</span>
                                                                        <div key={`${field.id}-${itemIndex}`}
                                                                             className={styles.repeatableItem}>
                                                                            {Object.entries(item).map(([key, value]) => (
                                                                                <div key={key}
                                                                                     className={styles.repeatableField}>
                                                                                <span
                                                                                    className={styles.repeatableFieldLabel}>{key}</span>
                                                                                    <span
                                                                                        className={styles.profileDetailsValue}>{String(value)}</span>
                                                                                </div>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    );
                                                }

                                                // For regular fields
                                                return (
                                                    <div key={`${field.id}-${fieldIndex}`}
                                                         className={styles.profileDetailsField}
                                                         style={{columnCount: 2}}>
                                                        <span className={styles.fieldLabel}>{field.label}</span>
                                                        {renderFieldValue(field)}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ProfileDetails;
