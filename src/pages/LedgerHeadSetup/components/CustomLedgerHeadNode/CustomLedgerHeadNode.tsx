import { Handle, Position } from "@xyflow/react";
import "./CustomLedgerHeadNode.css";
import Tooltip from "../../../../shared/components/Tooltip/Tooltip";
import { InfoCircle } from "../../../../shared/utilities/assets/shared.assets";
import NewTooltip from "../../../../shared/components/Tooltip/NewToolTip/NewTooltip";

interface CustomLedgerHeadNodeComponentProps {
  data: {
    type: "ledgerHead";
    children?: string[];
    ledgerHeadName?: string;
    ledgerHeadCode?: string;
    accountNature?: string;
    category?: string;
    isSystemAccount?: boolean;
    sequence?: string;
    onViewDetails?: (data: any) => void;
    matchesSearch?: boolean;
    searchActive?: boolean;
  };
  isConnectable: boolean;
}

const CustomLedgerHeadNode = ({ data, isConnectable }: CustomLedgerHeadNodeComponentProps) => {

  const handleViewDetails = () => {
    if (data.onViewDetails) {
      data.onViewDetails(data);
    }
  };

  // Determine if this node should be blurred or highlighted
  const shouldBlur = data.searchActive && !data.matchesSearch;
  const shouldHighlight = data.searchActive && data.matchesSearch;

  return (
    <div className={`custom-node ${shouldBlur ? 'node-blur' : ''} ${shouldHighlight ? 'node-highlight' : ''}`} onClick={handleViewDetails}>
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        style={{ backgroundColor: "#7859ED" }}
      />
      <div className="node-badge">Ledger Head</div>
      <div className="node-detail-button">
        <button onClick={handleViewDetails}>View Details</button>
      </div>
      <div className="node-Main">
      <NewTooltip content={[data.ledgerHeadName]} position="top-right">
          <h2 className="node-title">
            {data.ledgerHeadName || "Untitled Ledger Head"}
          </h2>
          </NewTooltip>
          <NewTooltip content={[data.ledgerHeadCode]} position="top-right">
          <div className="ledgerhead-node-code">
            {data.ledgerHeadCode || "N/A"}
          </div>
          </NewTooltip>
      </div>


      <div className="ledger-head-node-contact">
        <div >
          {`Account Nature: ${data.accountNature || "N/A"}`}
        </div>
        <div >
          {`Category: ${data.category || "N/A"}`}
        </div>
        <div >
          {`System Account: ${data.isSystemAccount ? "Yes" : "No"} | Sequence: ${data.sequence || "N/A"}`}
        </div>
        <div >
          {`${data.children?.length || 0} Sub-Ledger Head${data.children?.length !== 1 ? "s" : ""}`}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        style={{ background: "#7859ED" }}
      />
    </div>
  );
};

export default CustomLedgerHeadNode;
