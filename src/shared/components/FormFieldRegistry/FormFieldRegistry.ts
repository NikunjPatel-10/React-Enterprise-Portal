// src/components/FormFieldRegistry.ts (Updated)
import { ComponentType } from 'react';
import { FormField } from '../../utilities/model/form.model';
import { CheckboxField } from '../Fields/CheckboxField/CheckboxField';
import { CurrencyField } from '../Fields/CurrencyField/CurrencyField';
import { DateField } from '../Fields/DateField/DateField';
import { EmailField } from '../Fields/EmailField/EmailField';
import { RadioField } from '../Fields/RadioField/RadioField';
import { SelectField } from '../Fields/SelectField/SelectField';
import { TextareaField } from '../Fields/TextareaField/TextareaField';
import { TextField } from '../Fields/TextField/TextField';
import { NumberField } from '../Fields/NumberField/NumberField';
import { FileInputField } from '../Fields/FileInputField/FileInputField';
import { PasswordField } from '../Fields/PasswordField/PasswordField';
import { TimeField } from '../Fields/TimeField/TimeField';
import { RangeField } from '../Fields/RangeField/RangeField';
import { ColorField } from '../Fields/ColorField/ColorField';
import { PhoneInputField } from '../Fields/PhoneInputField/PhoneInputField';
import { UrlField } from '../Fields/UrlField/UrlField';
import { HiddenField } from '../Fields/HiddenField/HiddenField';
import { DateRangeField } from '../Fields/DateRangeField/DateRangeField';
import {LabelField} from "../Fields/LabelField/LabelField.tsx";
import { CheckboxGroupField } from '../Fields/CheckBoxGroupField/CheckBoxGroupField.tsx';
import { RadioGroupField } from '../Fields/RadioGroupField/RadioGroupField.tsx';
import { TimeRangeField } from '../Fields/TimeRangeField/TimeRangeField.tsx';
import { MultiSelectField } from '../Fields/MultiSelectField/MultiSelectField.tsx';
import { SearchableSelectField } from '../Fields/SearchableSelect/SearchableSelect.tsx';
import { SearchableMultiSelectField } from '../Fields/SearchableMultiSelect/SearchableMultiSelect.tsx';
import {NewFieldComponent} from "../Fields/BranchField/BranchField.tsx";



interface FieldProps {
  field: FormField;
  id: string;
  name: string;
  readOnly: boolean;
  value: any;
  onChange: (value: any) => void;
  onBlur: () => void;
  error?: string;
  touched?: boolean;
  formView?: boolean;
  formValues?: Record<string, any>;
}

// We'll define a registry to map field types to components
class FieldRegistry {
  private components: Record<string, ComponentType<FieldProps>> = {};

  register(type: string, component: ComponentType<FieldProps>): void {
    this.components[type] = component;
  }

  getComponent(type: string): ComponentType<FieldProps> | null {
    return this.components[type] || null;
  }
}

// Create and export a singleton instance
export const fieldRegistry = new FieldRegistry();

// Register all the field components
fieldRegistry.register('TEXT', TextField as ComponentType<FieldProps>);
fieldRegistry.register('NUMBER', NumberField as ComponentType<FieldProps>);
fieldRegistry.register('EMAIL', EmailField as ComponentType<FieldProps>);
fieldRegistry.register('TEL', PhoneInputField as ComponentType<FieldProps>);
fieldRegistry.register('SELECT', SelectField as ComponentType<FieldProps>);
fieldRegistry.register('MULTISELECT', MultiSelectField as ComponentType<FieldProps>);
fieldRegistry.register('SELECT_SEARCH', SearchableSelectField as ComponentType<FieldProps>);
fieldRegistry.register('MULTI_SELECT_SEARCH', SearchableMultiSelectField as ComponentType<FieldProps>);
fieldRegistry.register('RADIO', RadioField as ComponentType<FieldProps>);
fieldRegistry.register('CHECKBOX', CheckboxField as ComponentType<FieldProps>);
fieldRegistry.register('CURRENCY', CurrencyField as ComponentType<FieldProps>);
fieldRegistry.register('DATE', DateField as ComponentType<FieldProps>);
fieldRegistry.register('DATE_RANGE_PICKER', DateRangeField as ComponentType<FieldProps>);
fieldRegistry.register('TEXTAREA', TextareaField as ComponentType<FieldProps>);
fieldRegistry.register('FILE', FileInputField as ComponentType<FieldProps>);
fieldRegistry.register('ATTACHMENT', FileInputField as ComponentType<FieldProps>);
fieldRegistry.register('PASSWORD', PasswordField as ComponentType<FieldProps>);
fieldRegistry.register('TIME', TimeField as ComponentType<FieldProps>);
fieldRegistry.register('RANGE', RangeField as ComponentType<FieldProps>);
fieldRegistry.register('COLOR', ColorField as ComponentType<FieldProps>);
fieldRegistry.register('URL', UrlField as ComponentType<FieldProps>);
fieldRegistry.register('HIDDEN', HiddenField as ComponentType<FieldProps>);
fieldRegistry.register('LABEL', LabelField as ComponentType<FieldProps>);
fieldRegistry.register('CHECKBOXGROUP', CheckboxGroupField as ComponentType<FieldProps>);
fieldRegistry.register('RADIOGROUP', RadioGroupField as ComponentType<FieldProps>);
fieldRegistry.register('TIMERANGE', TimeRangeField as ComponentType<FieldProps>);
fieldRegistry.register('BRANCH', NewFieldComponent as ComponentType<FieldProps>);
fieldRegistry.register('CUSTOMER', NewFieldComponent as ComponentType<FieldProps>);
fieldRegistry.register('VENDOR', NewFieldComponent as ComponentType<FieldProps>);
fieldRegistry.register('EMPLOYEE', NewFieldComponent as ComponentType<FieldProps>);
fieldRegistry.register('DEPARTMENT', NewFieldComponent as ComponentType<FieldProps>);
fieldRegistry.register('DESIGNATION', NewFieldComponent as ComponentType<FieldProps>);
fieldRegistry.register('USER', NewFieldComponent as ComponentType<FieldProps>);

