import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import "./ProductSuccessPopup.css";
import Overlay from "../../Overlay/Overlay";
import Button from "../../Buttons/Button";
import {
  PaymentStatus,
  Phone,
  Mail,
} from "../../../utilities/assets/shared.assets";
import {
  getInitials,
  getNameColor,
} from "../../../../core/utilities/constants/core.constant";
import { STRINGS } from "../../../../core/utilities/constants/strings";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ROUTES } from "../../../../core/utilities/constants/routes";

type ProductSuccessPopupProps = {
  isActive: boolean;
  onAddProduct: () => void;
  onViewDetails: () => void;
  productData: any;
};

const ProductSuccessPopup: React.FC<ProductSuccessPopupProps> = ({
  isActive,
  onAddProduct,
  onViewDetails,
  productData,
}) => {
if(!isActive) return null

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tab = searchParams.get("mainTab");
console.log("productData", productData);
  useEffect(() => {
    if (isActive) {
      const firstButton = document.querySelector(
        ".button.button-tertiary"
      ) as HTMLButtonElement;
      if (firstButton) {
        firstButton.focus();
      }
    }
  }, [isActive]);

  const handleKeyDown = (event: React.KeyboardEvent, callback: () => void) => {
    if (event.key === "Enter") {
      callback();
    }
  };

  const formatTime = (time: string) => {
    if (!time) return "";
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  return ReactDOM.createPortal(
    <Overlay
      isActive={isActive}
      dismisable={() => {}}
      escapeClickDisabled={true}
      onEnterClick={onViewDetails}
    >
      <div
        className="product-success-popup"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="product-success-title"
        aria-modal="true"
      >
        <div className="product-success-elipsis" />

        <div className="product-success-content">
          <div className="product-success-header">
            <img src={PaymentStatus} height={100} />
            <div className="product-success-right">
              <h3
                id="product-success-title"
                className="product-success-title"
              >
                {STRINGS.NEW_PRODUCT_ADDED}
              </h3>
              <p className="product-success-message">
                {STRINGS.NEW_PRODUCT_ADDED_DESC}
              </p>
            </div>
          </div>

          <div className="product-info">
            <div className="product-header">
              <div
                className="product-avatar"
                style={{
                  backgroundColor: getNameColor(
                    productData?.productName ?? ""
                  ),
                }}
              >
                {getInitials(productData?.productName ?? "")}
              </div>

              <div className="product-details">
                <h4 className="product-name">
                  {productData?.productName || ""}
                </h4>
                <p className="product-code">
                  {productData?.productCode || ""}
                </p>
              </div>
            </div>

            {/* --- Additional Info Section --- */}
            <div className="product-extra-info-wrapper">
              <div className="product-extra-info">
             
              {productData?.stockCategory && (
                <div className="product-field">
                  <span className="product-field-label">Stock Category:</span>
                  <span className="product-field-value">
                    {productData.stockCategory}
                  </span>
                </div>
              )}
              
            
            </div>

            <div className="product-extra-info">
             
              {productData?.gstGroup && (
                <div className="product-field">
                  <span className="product-field-label">GST Group:</span>
                  <span className="product-field-value">
                    {productData.gstGroup}
                  </span>
                </div>
              )}
               {productData?.hsnSac && (
                <div className="product-field">
                  <span className="product-field-label">HSN/SAC Code:</span>
                  <span className="product-field-value">
                    {productData.hsnSac}
                  </span>
                </div>
              )}
            </div>
            </div>

            {/* --- Contact Info --- */}
            <div className="product-contact">
              <div className="product-contacts">
                {productData?.contactNumber && (
                  <div className="product-contact-field">
                    <p className="product-contact-label">
                      <img src={Phone} height={20} alt="phone" />
                      {productData?.contactNumber || ""}
                    </p>
                  </div>
                )}
                {productData?.email && (
                  <div className="product-contact-field">
                    <p className="product-contact-label">
                      <img src={Mail} height={20} alt="mail" />
                      {productData?.email || ""}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="product-success-action">
          <Button
            variant="tertiary"
            onClick={() => {
              navigate(`${ROUTES.PRODUCT_DASHBOARD}?mainTab=${tab}`, {
                replace: true,
              });
            }}
            onKeyDown={(e) => handleKeyDown(e, onViewDetails)}
          >
            {STRINGS.GO_TO_HOME}
          </Button>

          <Button
            variant="primary"
            onClick={onAddProduct}
            onKeyDown={(e) => handleKeyDown(e, onAddProduct)}
          >
            {STRINGS.ADD_NEW_PRODUCT}
          </Button>
        </div>
      </div>
    </Overlay>,
    document.body
  );
};

export default ProductSuccessPopup;
