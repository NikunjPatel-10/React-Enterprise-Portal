
import { Node } from '@xyflow/react';
import DesignationForm from '../../../pages/DepartmentSetup/components/Designation/DesignationForm';
import DepartmentForm from '../../../pages/DepartmentSetup/components/DepartmentForm/DepartmentForm';

export interface NodeOption {
  id: string;
  label: 'department' | 'designation';
  hasPlusIcons: boolean;
  hasMenu?: boolean;
}

export interface FlowNode extends Node {
  data: {
    type: 'department' | 'designation';
    [key: string]: any;
    children: string[];
  };
}

export const NODE_OPTIONS: NodeOption[] = [
  { id: 'option-1', label: 'department', hasPlusIcons: true, hasMenu: false },
  { id: 'option-2', label: 'designation', hasPlusIcons: true, hasMenu: false },
];

export const OPTION_TO_OPTION_MAP: Record<string, NodeOption[]> = {
  'department': [
    { id: 'option-1', label: 'department', hasPlusIcons: true, hasMenu: false }, // Departments can have departments
    { id: 'option-2', label: 'designation', hasPlusIcons: true, hasMenu: false }, // Departments can have designations
  ],
  'designation': [
    { id: 'option-2', label: 'designation', hasPlusIcons: true, hasMenu: false }, // Designations can only have designations
  ],
};

export const LEDGER_HEAD_MAP: NodeOption[] = [
  { id: 'option-2', label: 'ledgerHead', hasPlusIcons: true, hasMenu: false },
];

export const FORM_COMPONENT_MAP: Record<string, React.FC<any>> = {
  'department': DepartmentForm,
  'designation': DesignationForm,
};