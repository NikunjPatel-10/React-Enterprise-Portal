import  { useEffect, useState } from "react";
import styles from "./TermsAndConditions.module.css";
import Button from "../../shared/components/Buttons/Button";
import axiosInstance, {endpoints} from "../../utils/axios.ts";
import {DefaultModuleResponseModel} from "../../core/utilities/model/default_module_model.tsx";
import ApiFailurePopup from "../../shared/components/Popups/ApiFailurePopup/ApiFailurePopup.tsx";
import {useLocation, useNavigate} from "react-router-dom";
import { GreetingPopup } from "../../shared/components/Popups/Popups.ts";

const TermsAndConditions = () => {
  const [showGreetingPopup, setShowGreetingPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
  const [responseData,setResponseData] = useState<any>(null);
  const location = useLocation();


  const navigate = useNavigate();

  const saveEnterpriseTrialProcessApi = async (): Promise<void> => {
    setLoading(true);
    const dataApiValue = location.state?.dataApi;

    try {
      const response = await axiosInstance.post(
          endpoints.moduleData.saveEnterpriseTrialProcess,
          dataApiValue
      );
      const res: DefaultModuleResponseModel = response.data;
      if (res.rcode === 200) {
        setShowGreetingPopup(true);
      }
      if (res.rcode !== 200) {
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error("Error fetching default modules:", error);
    }
  };


  const handlePopState = ( )=> {
  navigate("/module-config" , {
              replace: true,
              state: {
                backData: true,
                currentStep:1,
              },
            });

  }
 
  useEffect(() => {
    console.log("useEffect: adding popstate listener");
    window.addEventListener("popstate", handlePopState);
    return () => {
      console.log("useEffect: removing popstate listener");
      window.removeEventListener("popstate", handlePopState);
    };
  }, [handlePopState]);

  return (
    <div className={styles.container}>
      <div className={styles.content}>
        <header className={styles.header}>
          <h1>Terms and Conditions</h1>
          <p className={styles.date}>
            Date:
             { new Date().toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </header>

        <div className={styles.welcomeSection}>
          <p>
            Welcome to Clapcle. Please read these Terms and Conditions ("Terms")
            carefully before using our mobile application and services. By
            accessing or using the app, you agree to be bound by these Terms. If
            you do not agree with any part of these terms, please do not use the
            app.
          </p>
        </div>

        <section className={styles.section}>
          <h2>About Clapcle</h2>
          <p>
            Clapcle is a business growth assistant designed to simplify how
            businesses monitor sales, manage leads, identify high-performing
            products, and make data-backed decisions. It serves as a dashboard
            for entrepreneurs and small teams to understand trends and improve
            operational efficiency using intelligent automation.
          </p>
          <p className={styles.missionText}>
            Our mission is to make business intelligence accessible to
            everyone—no complex tools, no technical expertise needed.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Eligibility and Access</h2>
          <p>To use Clapcle, you must:</p>
          <ul>
            <li>
              Be at least 18 years of age or the age of majority in your
              jurisdiction.
            </li>
            <li>
              Have the legal authority to enter into binding agreements on
              behalf of yourself or your business.
            </li>
            <li>
              Use the Platform in accordance with these Terms and applicable
              laws.
            </li>
          </ul>
          <p className={styles.reserveText}>
            We reserve the right to deny or revoke access to Clapcle if you fail
            to meet these requirements.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Account Creation and Responsibilities</h2>
          <p>When creating an account on Clapcle:</p>
          <ul>
            <li>
              You agree to provide truthful, current, and complete information.
            </li>
            <li>
              You are responsible for securing your login credentials and for
              all activities that occur under your account.
            </li>
            <li>
              You must not share your account credentials with anyone else or
              attempt to impersonate another user.
            </li>
          </ul>
          <p className={styles.reserveText}>
            Clapcle is not liable for any loss or damage resulting from
            unauthorized use of your account. If you suspect any breach or
            misuse, please notify us immediately.
          </p>
        </section>

        <section className={styles.section}>
          <h2>Permitted Use of the Platform</h2>
          <p>By using Clapcle, you agree to:</p>
          <ul>
            <li>
              Use the platform solely for legitimate business or analytical
              purposes.
            </li>
            <li>
              Not copy, reproduce, distribute, modify, or create derivative
              works from any part of the app without our explicit written
              consent.
            </li>
            <li>
              Not interfere with or disrupt the integrity or performance of the
              Platform.
            </li>
            <li>Not upload any viruses, malware, or harmful content.</li>
          </ul>
        </section>
      </div>

      <footer className={styles.footer}>
        {/* <div className={styles.footerContent}> */}
          <Button variant="secondary" onClick={() => {
            // window.history.replaceState({ state: { backData: true } }, "");
            // window.history.back();
            navigate("/module-config" , {
              replace: true,
              state: {
                backData: true,
                currentStep:1,
              },
            });
          }}>
            Back
          </Button>
          <Button variant="primary" disabled={loading} onClick={() => {
            saveEnterpriseTrialProcessApi();
          }}>
            Accept Terms & Conditions
          </Button>
        {/* </div> */}
      </footer>
      <GreetingPopup
        isOpen={showGreetingPopup}
        //  onClose={handleCloseGreeting}
      />
      <ApiFailurePopup
          isOpen={isApiFailureOpen}
          onClose={() => setIsApiFailureOpen(false)}
          responseData={responseData}
      />
    </div>
  );
};

export default TermsAndConditions;
