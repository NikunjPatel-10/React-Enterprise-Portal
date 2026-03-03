import { useEffect } from "react";
import { useState } from "react";
import "./Payment.css";
import PaymentDetail from "./components/PaymentDetail/PaymentDetail";
import ModulesDetails from "./components/ModuleDetails/ModuleDetails";
import Button from "../../shared/components/Buttons/Button";
import axiosInstance, { endpoints } from "../../utils/axios.ts";
import {
  EnterpriseBillingSummaryModel,
  EnterpriseBillingSummaryResponse,
} from "./utilities/EnterpriseBillingSummaryModel.tsx";
import { useLocation, useNavigate } from "react-router-dom";
import Loader from "../../shared/components/Loader/Loader.tsx";
import { PaymentStatusPopup } from "../../shared/components/Popups/Popups.ts";

const Payment = () => {
  const location = useLocation();
  const returnData = location.state?.dataApi;
  const receivedBillingSummary = location.state?.billingSummary;

  console.log("returnData", returnData);
  console.log("receivedBillingSummary", receivedBillingSummary);

  const [popupStatus, setPopupStatus] = useState<
    null | "progress" | "done" | "failed"
  >(null);
  const [isLoading, setIsLoading] = useState(true);
  const [users, setUsers] = useState(returnData?.users ?? null);
  const [branchs, setBranchs] = useState(returnData?.branches ?? null);
  const [selecetdSubIds, setSelecetdSubIds] = useState(
    returnData?.selectedSubmoduleIds ?? []
  );
  const [billingSummary, setBillingSummary] =
    useState<EnterpriseBillingSummaryModel | null>(null);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState<any>(null);
  const trialStatus = localStorage.getItem("trialStatus");
  const navigate = useNavigate()

  /**
   * disbale back button if trial is expired
   */
  /** Disable back button if trial is expired */
  useEffect(() => {
    if (trialStatus === "TRIAL_EXPIRED") {
      window.history.pushState(null, "", window.location.href);

      const handlePopState = () => {
        window.history.pushState(null, "", window.location.href);
      };

      window.addEventListener("popstate", handlePopState);

      return () => {
        window.removeEventListener("popstate", handlePopState);
      };
    }
  }, [trialStatus]);
  
  

  const handlePayment = () => {
    setPopupStatus("progress");

    // Simulate payment response
    setTimeout(() => {
      const isSuccess = Math.random() > 0.6; // simulate success/failure
      setPopupStatus(isSuccess ? "done" : "failed");
    }, 2000);
  };

  // Fetch billing summary from API
  const getEnterpriseBillingSummaryApi = async (): Promise<void> => {
    setIsLoading(true);
    try {
      const response = await axiosInstance.post(
        endpoints.moduleData.billingSummary,
        {
          numberOfUsers: users,
          numberOfBranches: branchs,
          subModulesIds: selecetdSubIds,
        },
        {
          screenName: "getEnterpriseBillingSummary-payment", // Pass the screen name here
        }
      );

      const res: EnterpriseBillingSummaryResponse = response.data;

      if (res.rcode === 200) {
        setBillingSummary(res.rdata);
        setIsLoading(false);
        console.log("Billing Summary:", res.rdata);
      }
      if (res.rcode !== 200) {
        setIsLoading(false);
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error fetching billing summary:", error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getEnterpriseBillingSummaryApi().then((r) =>
      console.log("Billing Summary:", r)
    );
  }, [users, branchs]);

  return (
    <div className="payment-page-wrapper">
      {/*<div className="payment-header-wrapper">*/}
      {/*  <button className="payment-back-button" onClick={() => window.history.back()}>*/}
      {/*    <img src={ArrowLeft} />*/}
      {/*    <p>Back</p>*/}
      {/*  </button>*/}
      {/*</div>*/}

      <div
        style={{
          backgroundColor: "#FEFCEB",
          borderRadius: "8px",
          maxWidth: "920px",
          alignSelf: "center",
          padding: "16px",
          display: "flex",
          flexDirection: "column",
          margin: "16px auto",
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "8px",
            fontSize: "14px",
            color: "#191D29",
            fontWeight: "400",
          }}
        >
          <span>Total Plan duration</span>
          <span>Remaining Plan duration</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "8px",
            fontSize: "14px",
            color: "#191D29",
            fontWeight: "bold",
          }}
        >
          <span>{billingSummary?.totalPlanDuration}</span>
          <span>{billingSummary?.remainingPlanDuration} Months</span>
        </div>
        <div
          style={{
            fontSize: "14px",
            color: "#191D29",
            fontWeight: "400",
            alignSelf: "center",
          }}
        >
          The change of module will be enabled for the remaining duration and
          charged on a pro-rated basis.
        </div>
      </div>

      {billingSummary?.finalBillingDetails.message && (
        <div
          className="final-billing-msg"
          style={{
            borderRadius: "8px",
            maxWidth: "920px",
            alignSelf: "center",
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            margin: "16px auto",
            boxSizing: "border-box",
          }}
        >
          {billingSummary?.finalBillingDetails.message}
        </div>
      )}
      <div className="payment-detail-wrapper">
        {billingSummary && (
          <PaymentDetail
            billingSummary={billingSummary}
            setBranchesCount={setBranchs}
            setUsersCount={setUsers}
          />
        )}
      </div>

      <div className="modules-detail-wrapper">
        {billingSummary && <ModulesDetails billingSummary={billingSummary} />}
      </div>

      <div className="footer-wrapper">
        <Button
          variant="primary"
          className="footer-button"
          onClick={handlePayment}
          disabled={isLoading}
        >
          {/* {"Save Note"} */}
          {"Proceed to Pay"}
          {isLoading && <Loader size={24} color="inherit" />}
        </Button>
      </div>

      <PaymentStatusPopup
        isOpen={!!popupStatus}
        onClose={() => setPopupStatus(null)}
        status={popupStatus as any}
      />
      
    </div>
  );
};

export default Payment;
