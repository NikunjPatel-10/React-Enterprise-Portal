import React, { useEffect, useState } from "react";
import ReactDOM from "react-dom";
import "./AddQuickAddressPopup.css";
import Overlay from "../../../../shared/components/Overlay/Overlay";
import { CloseCircle } from "../../../../shared/utilities/assets/shared.assets";
import Input from "../../Inputs/Input/Input";
import TextArea from "../../Inputs/TextArea/TextArea";
import SelectInput from "../../Inputs/SelectInput/SelectInput";
import { ADD_DELIVERY_ADDRESS_STRINGS } from "./strings";
import { getCities, getCountries, getStates } from "../../../utilities/services/shared.service";
import { STRINGS } from "../../../../core/utilities/constants/strings";


export interface DeliveryAddressFormData {
  addressName: string;
  registeredAddress: string;
  city: string;
  state: string;
  country: string;
  zipCode: string;
}

type Option = {
  value: string;
  label: string;
};

type AddDeliveryAddressPopupProps = {
  isActive: boolean;
  onCancel: () => void;
  onSave: (formData: DeliveryAddressFormData) => void;
  topOffset?: number;
  initialData?: Partial<DeliveryAddressFormData>;
  title?: string;
};

const AddDeliveryAddressPopup: React.FC<AddDeliveryAddressPopupProps> = ({
  isActive,
  onCancel,
  onSave,
  topOffset = 0,
  initialData = {},
  title = ADD_DELIVERY_ADDRESS_STRINGS.TITLE,
}) => {
  const [formData, setFormData] = useState<DeliveryAddressFormData>({
    addressName: initialData.addressName || "",
    registeredAddress: initialData.registeredAddress || "",
    city: initialData.city || "",
    state: initialData.state || "",
    country: initialData.country || "",
    zipCode: initialData.zipCode || "",
  });

  const [countries, setCountries] = useState<Option[]>([]);
  const [states, setStates] = useState<Option[]>([]);
  const [cities, setCities] = useState<Option[]>([]);

  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  // Fetch Countries
  useEffect(() => {
    if (!isActive) return;

    const fetchCountries = async () => {
      setLoadingCountries(true);
      try {
        const res = await getCountries();
        if (res.data.rcode === 200 && res.data.rdata) {
          const options = res.data.rdata.map((country: any) => ({
            value: country.countryId,
            label: country.countryName || "",
          }));
          setCountries(options);

          if (initialData.country) {
            setFormData((prev) => ({ ...prev, country: initialData.country }));
          } else if (options.length > 0) {
            const defaultCountry = options.find((c) => c.label === "India") || options[0];
            setFormData((prev) => ({ ...prev, country: defaultCountry.value }));
          }
        }
      } catch (error) {
        console.error("Failed to fetch countries:", error);
        alert("Failed to load countries.");
      } finally {
        setLoadingCountries(false);
      }
    };

    fetchCountries();
  }, [isActive, initialData.country]);

  // Fetch States
  useEffect(() => {
    if (!formData.country) {
      setStates([]);
      setCities([]);
      setFormData((prev) => ({ ...prev, state: "", city: "" }));
      return;
    }

    const fetchStates = async () => {
      setLoadingStates(true);
      try {
        const res = await getStates(formData.country);
        if (res.data.rcode === 200 && res.data.rdata) {
          const options = res.data.rdata.map((state: any) => ({
            value: state.stateId,
            label: state.stateName || "",
          }));
          setStates(options);

          if (initialData.state && options.some((s) => s.value === initialData.state)) {
            setFormData((prev) => ({ ...prev, state: initialData.state }));
          }
        } else {
          setStates([]);
        }
      } catch (error) {
        console.error("Failed to fetch states:", error);
        setStates([]);
      } finally {
        setLoadingStates(false);
      }
    };

    fetchStates();
  }, [formData.country, initialData.state]);

  // Fetch Cities
  useEffect(() => {
    if (!formData.state) {
      setCities([]);
      setFormData((prev) => ({ ...prev, city: "" }));
      return;
    }

    const fetchCities = async () => {
      setLoadingCities(true);
      try {
        const res = await getCities(formData.state);
        if (res.data.rcode === 200 && res.data.rdata) {
          const options = res.data.rdata.map((city: any) => ({
            value: city.cityId || city.cityName,
            label: city.cityName || "",
          }));
          setCities(options);

          if (initialData.city && options.some((c) => c.value === initialData.city)) {
            setFormData((prev) => ({ ...prev, city: initialData.city }));
          }
        } else {
          setCities([]);
        }
      } catch (error) {
        console.error("Failed to fetch cities:", error);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, [formData.state, initialData.city]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = () => {
    if (
      !formData.addressName.trim() ||
      !formData.registeredAddress.trim() ||
      !formData.city ||
      !formData.state ||
      !formData.country ||
      !formData.zipCode.trim()
    ) {
      alert(ADD_DELIVERY_ADDRESS_STRINGS.REQUIRED_FIELDS_ALERT);
      return;
    }

    onSave(formData);
    onCancel();
  };

  if (!isActive) return null;

  return ReactDOM.createPortal(
    <Overlay isActive={isActive} dismisable={onCancel} topOffset={topOffset}>
      <div className="add-address-popup-container" onClick={(e) => e.stopPropagation()}>
        <div className="add-address-popup-header">
          <h2>{title}</h2>
          <button className="add-address-popup-close" onClick={onCancel}>
            <img src={CloseCircle} alt="Close" />
          </button>
        </div>

        <div className="add-address-form">
          <Input
            name="addressName"
            label={ADD_DELIVERY_ADDRESS_STRINGS.ADDRESS_NAME_LABEL}
            placeholder={ADD_DELIVERY_ADDRESS_STRINGS.ADDRESS_NAME_PLACEHOLDER}
            value={formData.addressName}
            onChange={handleChange}
            required
          />

          <TextArea
            name="registeredAddress"
            label={ADD_DELIVERY_ADDRESS_STRINGS.FULL_ADDRESS_LABEL}
            placeholder={ADD_DELIVERY_ADDRESS_STRINGS.FULL_ADDRESS_PLACEHOLDER}
            value={formData.registeredAddress}
            onChange={handleChange}
            rows={4}
            required
          />

          <div className="form-row-grid">
            <SelectInput
              name="country"
              label={ADD_DELIVERY_ADDRESS_STRINGS.COUNTRY_LABEL}
              value={formData.country}
              onChange={(val) =>   handleChange({ target: { name: "country", value: val } })}
              options={countries}
              loading={loadingCountries}
              placeholder={ADD_DELIVERY_ADDRESS_STRINGS.COUNTRY_PLACEHOLDER}
              disabled={loadingCountries}
              required
            />

            <SelectInput
              name="state"
              label={ADD_DELIVERY_ADDRESS_STRINGS.STATE_LABEL}
              value={formData.state}
              onChange={(val) => handleChange({ target: { name: "state", value: val } })}
              options={states}
              loading={loadingStates}
              placeholder={
                states.length === 0
                  ? ADD_DELIVERY_ADDRESS_STRINGS.STATE_NO_OPTIONS
                  : ADD_DELIVERY_ADDRESS_STRINGS.STATE_PLACEHOLDER
              }
              disabled={loadingStates || states.length === 0}
              required
            />
          </div>

          <div className="form-row-grid">
            <SelectInput
              name="city"
              label={ADD_DELIVERY_ADDRESS_STRINGS.CITY_LABEL}
              value={formData.city}
              onChange={(val) => handleChange({ target: { name: "city", value: val } })}
              options={cities}
              loading={loadingCities}
              placeholder={
                cities.length === 0
                  ? ADD_DELIVERY_ADDRESS_STRINGS.CITY_NO_OPTIONS
                  : ADD_DELIVERY_ADDRESS_STRINGS.CITY_PLACEHOLDER
              }
              disabled={loadingCities || cities.length === 0}
              required
            />

            <Input
              name="zipCode"
              label={ADD_DELIVERY_ADDRESS_STRINGS.ZIP_CODE_LABEL}
              placeholder={ADD_DELIVERY_ADDRESS_STRINGS.ZIP_CODE_PLACEHOLDER}
              value={formData.zipCode}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="add-address-popup-footer">
          <button className="btn-cancel" onClick={onCancel}>
            {STRINGS.CANCEL}
          </button>
          <button className="btn-save" onClick={handleSubmit}>
            {STRINGS.SAVE}
          </button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default AddDeliveryAddressPopup;