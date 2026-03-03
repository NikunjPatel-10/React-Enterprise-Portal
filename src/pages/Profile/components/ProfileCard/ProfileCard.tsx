import React, { useState, useRef } from "react";
import "./ProfileCard.css";
import BillingSummary, {
  BillingSummaryData,
} from "../BillingSummary/BillingSummary";

const dummyData: BillingSummaryData = {
  subscriptionType: "Monthly",
  billingDate: "May 15, 2025",
  paymentMethod: "**** 3821 (Visa)",
  status: "Active",
  savedAmount: "₹12,000",
};

export default function TopCardSummary({ compnayProfile }: any) {
  console.log("companyProfile", compnayProfile);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);


  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // useEffect(()=>{
  //    async function getProfileData(){
  //     try {
  //       if(compnayProfile.companyLogo){
  //       const response = await getProfileImageFile(compnayProfile.companyLogo);
  //       const res = response.data;
  //       if (res.rcode === 200) {
  //         const profileFile = base64ToFile(
  //           res?.rdata?.fileBase64,
  //           res?.rdata?.fileName,
  //           "image/jpeg"
  //         );
  //         setPreviewUrl( URL.createObjectURL(profileFile));
  //         // updatedFormData["profileImage"] = { file: profileFile, previewUrl };
  //       }
  //       }
  //     } catch (error) {
  //       console.log(error);
  //     }
  //   }
  //   getProfileData()
  // },[compnayProfile.companyLogo])

  return (
    <div className="profile-card-wrapper">
      <div className="profile-card">
        <div className="profile-image-container">
          <div className="company-profile-avatar">
            <span className="company-profile-avatar-text">
              {compnayProfile?.companyPrimaryInfoSection?.branchTitle?.charAt(
                0
              )}
            </span>
          </div>
          {/* <img 
            src={previewUrl ? previewUrl : DefaultProfile} 
            alt="profile" 
            className="profile-avatar" 
          /> */}

          {/* <img 
            src={Pencil} 
            alt="edit" 
            className="profile-edit-icon" 
            onClick={triggerFileInput}
          /> */}
        </div>
        {/* <div className="profile-name">{compnayProfile.legalName}</div> */}
        <div className="profile-verified">Verified</div>
      </div>

      <BillingSummary data={dummyData} />
    </div>
  );
}
