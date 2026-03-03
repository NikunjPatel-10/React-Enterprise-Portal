import  { useState } from "react";
import "./SubscriptionOverview.css";
import { ArrowDown, ArrowRightColored, ArrowTop} from "../../../../shared/utilities/assets/shared.assets";
import Button from "../../../../shared/components/Buttons/Button";

const SubscriptionOverview = () => {
  const [additionalBranchesOpen, setAdditionalBranchesOpen] = useState(true);

  const [additionalBranches, setAdditionalBranches] = useState([
    { id: "branch1", name: "Branch #1", cost: 5000 },
    { id: "branch2", name: "Branch #2", cost: 5000 },
    { id: "branch3", name: "Branch #3", cost: 5000 },
  ]);

  const numberOfUsers = 10;
  const pricePerUser = 4800;
  const numberOfModules = 8;
  const numberOfBranches = 3;
  const subscriptionType = "Monthly";
  const subtotal = numberOfUsers * pricePerUser;
  const gst = Math.round(subtotal * 0.18); // 18% GST
  const otherCharges = 2000;
  const total =
    subtotal + gst + otherCharges + additionalBranches.length * 5000;

 

  return (
    <div className="subscription-container">
      <div className="subscription-header">
        <h2 className="subscription-title">Subscription Details</h2>
        <Button variant="secondary"  onClick={() => window.location.href = "/payment" }>
          Change Plan <img src={ArrowRightColored}/>
        </Button>
      </div>

      <div className="subscription-content">
        <div className="details-section">
          <div className="detail-row">
            <span className="detail-label">Number Of Users</span>
            <span className="detail-value">{numberOfUsers}</span>
          </div>

          <div className="detail-row highlighted">
            <span className="detail-label">Price Per User</span>
            <span className="detail-value">₹{pricePerUser}</span>
          </div>

          <div className="detail-row">
            <span className="detail-label">No. Of Modules</span>
            <span className="detail-value">
              {numberOfModules}{" "}
              <a href="/update-modules" className="view-modules">
                View Modules
              </a>
            </span>
          </div>

          <div className="detail-row">
            <span className="detail-label">Number Of Branches</span>
            <span className="detail-value">{numberOfBranches}</span>
          </div>

          <div className="accordion-card">
            <div
              className="accordion-header"
              onClick={() =>
                setAdditionalBranchesOpen(!additionalBranchesOpen)
              }
            >
              <span>Additional Branches Selected</span>
              <img
                src={
                  additionalBranchesOpen
                    ? ArrowTop
                    : ArrowDown
                }
                alt="Toggle"
                className="accordion-icon"
              />
            </div>

            {additionalBranchesOpen && (
              <div className="accordion-body">
                {additionalBranches.map((branch, index) => (
                  <div
                    key={branch.id}
                    className={`branch-row ${
                      index === additionalBranches.length - 1 ? "last" : ""
                    }`}
                  >
                    <span>{branch.name}</span>
                    <span>₹{branch.cost}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="summary-section">
          <div className="summary-row">
            <span className="summary-label">Subscription Type</span>
            <span className="summary-value">{subscriptionType}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">Sub-Total</span>
            <span className="summary-value">₹{subtotal}</span>
          </div>
          <div className="summary-row">
            <span className="summary-label">GST</span>
            <span className="summary-value">18%</span>
          </div>
          <div className="summary-row " style={{borderBottom: "2px dashed rgba(192, 189, 189, 1)"}}>
            <span className="summary-label">Other Charges</span>
            <span className="summary-value">₹{otherCharges}</span>
          </div>
          <div className="summary-row total">
            <span className="summary-label">Total</span>
            <span className="summary-value" style={{fontWeight: "700"}}>₹{total}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionOverview;
