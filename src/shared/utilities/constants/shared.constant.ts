import ApprovedForm from "../../components/WorkFlow/Popups/ApprovedFormPopup/ApprovedFormPopup";
import ApproverForm from "../../components/WorkFlow/Popups/Approver/ApproverForm";
import RejectedForm from "../../components/WorkFlow/Popups/RejectedFormPopup/RejectedFormPopup";
import SendForApprovalPopup from "../../components/WorkFlow/Popups/SendForApprovalPopup";
import SLABreachForm from "../../components/WorkFlow/Popups/SLABreach/SLABreach";
import { NodeOption } from "../types/nodeOptions";




export const NODE_OPTIONS: NodeOption[] = [
    { id: 'option-1', label: 'Draft Submit', hasPlusIcons: true, hasMenu: false },
    { id: 'option-2', label: 'Send for Approval', hasPlusIcons: true, hasMenu: true },
    { id: 'option-3', label: 'Approver', hasPlusIcons: true, hasMenu: true },
    { id: 'option-4', label: 'SLA Breach', hasPlusIcons: true, hasMenu: true },
    { id: 'option-5', label: 'Rejected', hasPlusIcons: true, hasMenu: true },
    { id: 'option-6', label: 'Approved', hasPlusIcons: true, hasMenu: true },
    { id: 'option-7', label: 'Notification', hasPlusIcons: true, hasMenu: false },
    { id: 'option-8', label: 'End', hasPlusIcons: false, hasMenu: false }, // End node doesn't need plus icons
];

// Map each node label to the options (next nodes) it can connect to
export const OPTION_TO_OPTION_MAP: Record<string, NodeOption[]> = {
    'Customer': [
        NODE_OPTIONS[0], // Customer
        NODE_OPTIONS[1], // Draft Submit
         NODE_OPTIONS[4], // Rejected
    ],
    'Send for Approval': [
        NODE_OPTIONS[2], // Approver
        NODE_OPTIONS[3], // SLA Breach
    ],
    'Approver': [
        NODE_OPTIONS[4], // Rejected
        NODE_OPTIONS[5], // Approved
        NODE_OPTIONS[6], // Notification
    ],
    'SLA Breach': [
        NODE_OPTIONS[6], // Notification
        NODE_OPTIONS[7], // End
    ],
    'Rejected': [
        // NODE_OPTIONS[1], // Draft Submit
        // NODE_OPTIONS[7], // Notification
        NODE_OPTIONS[7], // End
    ],
    'Approved': [
        NODE_OPTIONS[6], // Notification
        NODE_OPTIONS[7], // End
    ],
    'Notification': [
        NODE_OPTIONS[7], // End
    ],
    'End': [], // End node has no outgoing options
    // Default for any unmapped label
    default: [
        NODE_OPTIONS[0], // Customer
        NODE_OPTIONS[1], // Draft Submit
        NODE_OPTIONS[2], // Send for Approval
    ],
};

// Map each node label to its specific form component
export const FORM_COMPONENT_MAP: Record<string, React.FC<any>> = {
    // 'Customer': SendForApprovalPopup,
    // 'Draft Submit':SendForApprovalPopup,
    'Send for Approval': SendForApprovalPopup,
    'Approver':ApproverForm,
    'SLA Breach': SLABreachForm,
    'Rejected': RejectedForm,
    'Approved': ApprovedForm,
    // 'Notification': SendForApprovalPopup,
};

export const ledgerHeadId = 21