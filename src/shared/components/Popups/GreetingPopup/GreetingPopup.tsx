import React, { useState } from "react";
import ReactDOM from "react-dom";
import "./GreetingPopup.css";
import Overlay from "../../Overlay/Overlay.tsx"; // Adjust path as needed
import {
  Greeting,
  RightGrayArrow,
} from "../../../utilities/assets/shared.assets.ts";
import Button from "../../Buttons/Button.tsx";
import axiosInstance, { endpoints } from "../../../../utils/axios.ts";
import { TrialStatusResponse } from "../../../../core/utilities/model/TrialStatusData.ts";
import { useNavigate } from "react-router-dom";
import { STRINGS } from "../../../../core/utilities/constants/strings.tsx";

interface GreetingPopupProps {
  isOpen: boolean;
  // onClose: () => void;
}

const GreetingPopup: React.FC<GreetingPopupProps> = ({ isOpen,  }) => {
  

  const [isApiFailureOpen, setIsApiFailureOpen] = useState(false);
const [responseData,setResponseData] = useState<any>(null);
  const navigate = useNavigate();

  const checkTrialStatusApi = async (): Promise<void> => {
    try {
      const response = await axiosInstance.get(
        endpoints.moduleData.checkTrialStatus
      );
      const res: TrialStatusResponse = response.data;
      if (res.rcode === 200) {
        localStorage.setItem("trialStatus", res.rdata.trialStatus);
        navigate("/home");
      }
      if (res.rcode !== 200) {
        setResponseData(res)
        setIsApiFailureOpen(true);
      }
    } catch (error) {
      console.error("Error during login:", error);
    }
  };


  
  return ReactDOM.createPortal(
    <Overlay isActive={isOpen}
    //  onClick={}
    onEnterClick={checkTrialStatusApi}
     >
      <div className="greetings-container" onClick={(e) => e.stopPropagation()}>
        <div className="popup-elipsis"  
        // onClick={}
        />
        <div className='empty-layer'></div>
        <h2 className="greetings-title">{STRINGS.GREETING_TITLE}</h2>
        <p className="greetings-description">
         {STRINGS.GREETING_DESC_TEXT_ONE}<br />
          {STRINGS.GREETING_DESC_TEXT_TWO}
        </p>
        <div className="greetings-steps">
          <h3 className="greetings-subtitle">{STRINGS.GREETING_SUBTITLE}</h3>
          <div className="greetings-step-container">
            <div className="greetings-step">
              <img
                src={Greeting}
                alt="Trial Step 1"
                className="greetings-step-img"
              />
              <p className="greetings-step-text">
                {STRINGS.GREETING_DESC_TEXT_THREE}
              </p>
            </div>
            <div className="greetings-arrow">
              <img src={RightGrayArrow} />
            </div>
            <div className="greetings-step">
              <img
                src={Greeting}
                alt="Trial Step 2"
                className="greetings-step-img"
              />
              <p className="greetings-step-text">
                {STRINGS.GREETING_DESC_TEXT_FOUR}
              </p>
            </div>
          </div>
        </div>

        <p className="greetings-description">
        {STRINGS.GREETING_DESC_TEXT_FIVE}
        </p>
        <div className="popup-elipsis footer" 
        // onClick={onClose}
        />
        <div className="greetings-button-container">
          <Button
            variant="primary"
            onClick={() => {
              checkTrialStatusApi();
            }}
            className="greetings-button"
          >
           {STRINGS.GREETING_BTN_TEXT}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default GreetingPopup;
