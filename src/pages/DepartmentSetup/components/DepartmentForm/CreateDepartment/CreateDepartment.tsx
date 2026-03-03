import { useEffect, useState } from 'react';
import './CreateDepartment.css';
import ProfileUpdatedPopup from '../../../../Profile/Edit-Profile/components/ProfileUpdatedPopup/ProfileUpdatedPopup';
import DepartmentForm from '../DepartmentForm';
import { lockScroll, unlockScroll } from '../../../../../shared/utilities/functions/scrollLock';
import { SuccessMessagePopup } from '../../../../../shared/components/Popups/Popups';
import { useNavigate, useNavigation } from 'react-router-dom';

const CreateDepartment = () => {
const [isProfileUpdated, setIsProfileUpdated] = useState(false);
const navigate = useNavigate();

    useEffect(() => {

      lockScroll()
 
      return () => {
        unlockScroll()
      };
    }, [])

  return (
    <>
    <div className="app-container">
      <DepartmentForm/>

      <ProfileUpdatedPopup
      isActive={isProfileUpdated}
      onClose={() => setIsProfileUpdated(false)}
      onViewProfile={() => setIsProfileUpdated(false)}
      onGoToDashboard={() => setIsProfileUpdated(false)}
      
      />
<SuccessMessagePopup
isActive={isProfileUpdated}
onClose={() => setIsProfileUpdated(false)}
title="Profile Updated Successfully"
message=" Your profile details have been successfully updated. You can now start using our platform without any interruptions."
primaryLabel="Go to Dashboard"
secondaryLabel="View Profile"
onPrimaryAction={() => {
  setIsProfileUpdated(false)
  navigate('/home')}}
onSecondaryAction={() => {
  setIsProfileUpdated(false)
navigate('/profile')

}}

/>


    </div>
    </>
  )
}



export default CreateDepartment