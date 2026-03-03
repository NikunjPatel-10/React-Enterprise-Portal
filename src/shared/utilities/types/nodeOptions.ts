// src/utilities/types/nodeOptions.ts
import { Node, Edge } from '@xyflow/react';

export interface NodeOption {
  id: string;
  label: string;
  hasPlusIcons?: boolean;
  hasMenu?: boolean;
}

export interface Option {
  label: string;
  value: string;
}

export interface FormValues {
  data?: any;
  name?: string;
  description?: string;
  customOptions?: NodeOption[]; // For custom node options
  [key: string]: any; // For dynamic form fields
}

export interface FlowNode extends Node {
  type: 'custom';
  data: {
    id: string;
    label: string;
    data?: any;
    description?: string;
    hasPlusIcons?: boolean;
    hasMenu?: boolean;
    options?: NodeOption[];
    status?: string;
    // Fields for Send for Approval
    days?: number;
    approvers?: number;
    threshold?: number;
    // Fields for Customer
    customerName?: string;
    customerId?: string;
    // Fields for Draft Submit
    draftTitle?: string;
    submittedBy?: string;
    // Fields for Approver
    approverName?: string;
    decisionDeadline?: string;
    approverSummary?: string; // Added for Approver form summary
    // Fields for SLA Breach
    breachReason?: string;
    escalationLevel?: string;
    // Fields for Rejected
    rejectionReason?: string;
    reassignedTo?: string;
    // Fields for Approved
    approvedBy?: string;
    approvalDate?: string;
    // Fields for Notification
    recipient?: string;
    message?: string;
    // Fields for Approver form
    individuals?: Option[];
    designations?: Option[];
    [key: string]: any; // For additional dynamic fields
  };
}

export interface CustomNodeProps {
  id: string;
  data: FlowNode['data'];
  selected?: boolean;
  onAddNode: (sourceNodeId: string, option: NodeOption, formValues?: FormValues) => Promise<void>;
  onOpenMenu: (nodeId: string) => void;
  onCloseMenu: () => void;
  isMenuOpen: boolean;
  popupContent: React.ReactNode | null;
  onDeleteNode?: (nodeId: string) => void; // Added for delete functionality
}

export interface HistoryEntry {
  action: string;
  timestamp: string;
  details:
    | { draft: Draft; apiResponse?: any; apiError?: string } // save_draft
    | {
        nodeId: string;
        updatedData: Partial<FlowNode['data']>;
        previousData: FlowNode['data'];
        updatedNode: FlowNode;
      } // update_node
    | {
        sourceNodeId: string;
        newNodeId: string;
        label: string;
        position: { x: number; y: number };
        formValues?: FormValues;
        option: NodeOption;
        edge: Edge;
      } // add_node
    | {
        newNodeId: string;
        label: string;
        position: { x: number; y: number };
      } // add_node_dnd (new for drag-and-drop)
    | {
        edgeId: string;
        source: string;
        target: string;
        type: string;
        markerEnd: 'arrow' | 'line' | undefined;
      } // add_edge
    | {
        nodeId: string;
        nodeData: FlowNode;
        connectedEdges: Edge[];
      } // delete_node (new for node deletion)
    | { edgeType: 'arrow' | 'line' } // set_edge_type
    | { flowName: string; flowDescription: string } // create_workflow
    | { value: string } // cancel
    | {}; // generic
}

export interface Draft {
  version: string;
  timestamp: string;
  nodes: FlowNode[];
  edges: Edge[];
  edgeType: 'arrow' | 'line';
  history: HistoryEntry[];
  flowName?: string;
  flowDescription?: string;
}