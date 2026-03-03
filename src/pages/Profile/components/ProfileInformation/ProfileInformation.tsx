import { useEffect, useState } from "react";
import "./ProfileInformation.css";
import Tabs from "../../../../shared/components/Tab/Tabs";
import { Mail, Phone } from "../../../../shared/utilities/assets/shared.assets";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import FilePreview from "../FilePreview/FilePreview.tsx";

export default function ProfileInformation({ setCompanyProfile }: any) {
  interface LocationDetails {
    country: string;
    state: string;
    city: string;
  }
  const [activeTab, setActiveTab] = useState("About");
  const [profileData, setProfileData] = useState<any>(null);
  const [profileJsonData, setProfileJsonData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [locationDetails, setLocationDetails] = useState<LocationDetails>({
    country: "",
    state: "",
    city: "",
  });

  // Types
  interface AboutData {
    contactPerson: string;
    email: string;
    contactNumber: string;
  }

  interface LocationData {
    address: string;
    state: string;
    city: string;
    country: string;
    pinCode: string;
  }

  interface CompanyDocData {
    gstRegistrationType: string;
    gstNumber: string;
    gstCertificate: string;
    panNumber: string;
    panCard: string;
    branchCode: string;
    branchType: string;
    branchTitle: string;
    branchCategory: string;
    establishmentDate: string;
  }

  interface BankDetailsData {
    bankName: string;
    ifscCode: string;
    micrNumber: string;
    accountNumber: string;
  }

  // Enhanced Field type for tab configs with columnSpan
  interface FieldConfig {
    key: string;
    label: string;
    icon?: string;
    columnSpan?: number; // Number of columns this field should span (default: 1)
  }

  // Tab field configs with column spans
  const aboutFields: FieldConfig[] = [
    // { key: "companyName", label: "Company Name", columnSpan: 1 },
    // { key: "industry", label: "Industry", columnSpan: 1 },
    { key: "contactPerson", label: "Contact Person Name", columnSpan: 1 },
    { key: "email", label: "Mail Id", icon: Mail, columnSpan: 1 },
    {
      key: "contactNumber",
      label: "Contact Number",
      icon: Phone,
      columnSpan: 1,
    },
  ];

  const locationFields: FieldConfig[] = [
    { key: "address", label: "Registered Address", columnSpan: 2 },
    { key: "country", label: "Country", columnSpan: 1 },
    { key: "state", label: "State", columnSpan: 1 },
    { key: "city", label: "City", columnSpan: 1 },
    { key: "pinCode", label: "Pin Code", columnSpan: 1 },
  ];

  const documentFields: FieldConfig[] = [
    {
      key: "gstRegistrationType",
      label: "GST Registration Type",
      columnSpan: 1,
    },
    { key: "gstNumber", label: "GST Number", columnSpan: 1 },
    { key: "gstCertificate", label: "GST Certificate", columnSpan: 1 },
    { key: "panNumber", label: "PAN Number", columnSpan: 1 },
    { key: "panCard", label: "PAN Card", columnSpan: 1 },
    { key: "branchCode", label: "Branch Code", columnSpan: 1 },
    { key: "branchType", label: "Branch Type", columnSpan: 1 },
    { key: "branchTitle", label: "Branch Title", columnSpan: 1 },
    { key: "branchCategory", label: "Branch Category", columnSpan: 1 },
    { key: "establishmentDate", label: "Establishment Date", columnSpan: 1 },
  ];

  const bankDetailsFieldS: FieldConfig[] = [
    { key: "bankName", label: "Bank name", columnSpan: 1 },
    { key: "accountNumber", label: "Account Number", columnSpan: 1 },
    { key: "ifscCode", label: "IFSC code", columnSpan: 1 },
    { key: "micrNumber", label: "MICR Number", columnSpan: 1 },
  ];

  /**
   * Function to fetch profile data
   * @returns
   */
  const getProfileData = async () => {
    try {
      setLoading(true);
      const response = await axiosInstance.post(
        endpoints.profile.getEnterPriceProfile
      );
      if (response.data.rcode === 200) {
        setCompanyProfile(response?.data?.rdata?.dataJson?.record);
        setProfileData(response.data.rdata.dataJson.record);
        setProfileJsonData(response.data.rdata.uiJson.uiJson);
        console.log("Profile Data:", response.data.rdata.uiJson.uiJson);
        setLoading(false);
      } else {
        console.error("Error fetching profile data:", response.data);
        setLoading(false);
        return;
      }
    } catch (error) {
      console.error("Error fetching profile data:", error);
      setLoading(false);
    }
  };

  /**
   * to getting country data
   */
  const getCountry = async () => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.countries}?countryId=${profileData.locationDetailsSection.country}`
      );
      const res = response.data;
      if (res.rcode === 200) {
        if (response?.data?.rdata) {
          setLocationDetails((prevState: LocationDetails) => ({
            ...prevState,
            country: response?.data?.rdata[0]?.countryName,
          }));
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  /**
   * for getting state data
   */
  const getState = async () => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.states}?countryId=${profileData.locationDetailsSection.country}&&stateId=${profileData.locationDetailsSection.state}`
      );
      const res = response.data;
      if (res.rcode === 200) {
        if (response?.data?.rdata) {
          setLocationDetails((prevState: LocationDetails) => ({
            ...prevState,
            state: response?.data?.rdata[0]?.stateName,
          }));
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  /**
   * for getting city data
   */
  const getCity = async () => {
    try {
      const response = await axiosInstance.get(
        `${endpoints.cities}?countryId=${profileData.locationDetailsSection.country}&&stateId=${profileData.locationDetailsSection.state}&&cityId=${profileData.locationDetailsSection.city}`
      );
      const res = response.data;
      if (res.rcode === 200) {
        setLocationDetails((prevState: LocationDetails) => ({
          ...prevState,
          city: response?.data?.rdata[0]?.cityName,
        }));
      }
    } catch (error) {
      console.log(error);
    }
  };

  /**
   * state , city and country are depend on profile data
   */
  useEffect(() => {
    if (profileData) {
      getCountry(), getState(), getCity();
    }
  }, [profileData, setProfileData]);

  // Map API response to our data structures
  const mapResponseToData = () => {
    if (locationDetails) {
      if (!profileData)
        return {
          aboutData: {},
          locationData: {},
          companyDocData: {},
          bankDetailsData: {},
        };

      console.log("Mapping data:", profileData);

      // Map API data to AboutData structure
      const aboutData: AboutData = {
        contactPerson: profileData.contactInfoSection.contactPersonName || "-",
        email: profileData.contactInfoSection.emailAddress || "-",
        contactNumber: profileData.contactInfoSection.phoneNumber || "-",
      };

      // Map API data to LocationData structure
      const locationData: LocationData = {
        address: profileData.locationDetailsSection.registeredAddress || "-",
        country: locationDetails.country || "-",
        state: locationDetails.state || "-",
        city: locationDetails.city || "-",
        pinCode: profileData.locationDetailsSection.pinCode || "-",
      };

      // Map API data to CompanyDocData structure
      const companyDocData: CompanyDocData = {
        gstRegistrationType:
          profileData.companyPrimaryInfoSection.gstRegistrationType || "-",
        gstNumber: profileData.companyPrimaryInfoSection.gstNumber || "-",
        gstCertificate: profileData.documentsSection.gstCertificate || "-",
        panNumber: profileData.companyPrimaryInfoSection.panNumber || "-",
        panCard: profileData.documentsSection.panCardImage || "-",
        branchCode: profileData.companyPrimaryInfoSection.branchCode || "-",
        branchType: profileData.companyPrimaryInfoSection.branchType || "-",
        branchTitle: profileData.companyPrimaryInfoSection.branchTitle || "-",
        branchCategory:
          profileData.companyPrimaryInfoSection.branchCategory || "-",
        establishmentDate:
          profileData.companyPrimaryInfoSection.establishmentDate || "-",
      };

      const bankDetailsData: BankDetailsData = {
        bankName: profileData.bankDetailSection.bankName || "-",
        accountNumber: profileData.bankDetailSection.accountNumber || "-",
        ifscCode: profileData.bankDetailSection.ifscCode || "-",
        micrNumber: profileData.bankDetailSection.micrNumber || "-",
      };

      return { aboutData, locationData, companyDocData, bankDetailsData };
    }
  };

  useEffect(() => {
    getProfileData().then((r) => console.log(r));
  }, []);

  const getActiveFields = () => {
    const { aboutData, locationData, companyDocData, bankDetailsData } =
      mapResponseToData();

    switch (activeTab) {
      case "About":
        return { fields: aboutFields, data: aboutData };
      case "Location Details":
        return { fields: locationFields, data: locationData };
      case "Company Info & Documents":
        return { fields: documentFields, data: companyDocData };
      case "Bank Details":
        return { fields: bankDetailsFieldS, data: bankDetailsData };
      default:
        return { fields: [], data: {} };
    }
  };

  const { fields, data } = getActiveFields();
  console.log("data", data);

  return (
    <div className="profile-information-wrapper">
      <div className="profile-information-header">
        <Tabs
          tabs={[
            { label: "About", active: activeTab === "About" },
            {
              label: "Company Info & Documents",
              active: activeTab === "Company Info & Documents",
            },
            {
              label: "Location Details",
              active: activeTab === "Location Details",
            },
            { label: "Bank Details", active: activeTab === "Bank Details" },
          ]}
          // paramKey="profileInfoTab"
          onTabChange={(label) => setActiveTab(label)}
        />
        {/* <Button variant="primary" onClick={() => {
                    navigate('/edit-profile', {
                        state: {
                            profileJsonData: profileJsonData,
                            profileData: profileData,
                        }
                    });
                }}>Edit & Update</Button> */}
      </div>

      <div className="profile-information-content">
        {loading ? (
          <div className="loading-indicator">
            Loading profile information...
          </div>
        ) : (
          <div className="profile-information-grid">
            {fields.map(({ key, label, icon, columnSpan = 1 }) => {
              const isFileField = ["panCard", "gstCertificate"].includes(key);
              return (
                <div
                  key={key}
                  className="profile-information-field"
                  style={{ gridColumn: `span ${columnSpan}` }}
                >
                  <label className="profile-information-label">{label}</label>
                  {isFileField ? (
                    <FilePreview value={data[key]} />
                  ) : icon ? (
                    <div className="profile-information-row">
                      <img
                        src={icon}
                        alt={label}
                        className="profile-information-icon"
                      />
                      <span>{data[key] || "-"}</span>
                    </div>
                  ) : (
                    <div className="profile-information-value">
                      {data[key] || "-"}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
