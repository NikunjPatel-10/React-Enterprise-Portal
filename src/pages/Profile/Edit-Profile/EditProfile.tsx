import { useState } from 'react';
import ProfileUpdatedPopup from './components/ProfileUpdatedPopup/ProfileUpdatedPopup';
import { UserProfileForm } from './components/UserProfileForm/UserProfileForm';
import { useLocation } from 'react-router-dom';
import axiosInstance, { endpoints } from '../../../utils/axios';
import moment from 'moment';

const EditProfile = () => {
  const [isProfileUpdated, setIsProfileUpdated] = useState(true);
  const location = useLocation();
  const { profileJsonData, profileData } = location.state as {
    profileJsonData: any;
    profileData: any;
  } || {};

  const handleSubmit = async (formData: Record<string, any>, schema: any) => {
    const sectionWiseDataMap: Record<string, any> = {};
    const attachment: Record<string, any> = {};
    let hasValidationErrors = false;

    schema.sections.forEach((section: any) => {
      const sectionAttachments: Record<string, any> = {};
      const sectionValues: Record<string, any> = {};

   
        section.fields.forEach((field: any) => {
          const value = formData[field.id];
          let fieldValue: any = '';

          if (
            field.type === 'DATE_RANGE_PICKER' &&
            typeof value === 'object' &&
            value?.startDate &&
            value?.endDate
          ) {
            fieldValue = {
              startDate: moment(value.startDate).format('YYYY-MM-DD'),
              endDate: moment(value.endDate).format('YYYY-MM-DD'),
            };
          } else if (
            value !== undefined &&
            value !== null &&
            (field.type.toUpperCase() !== 'FILE' && field.type.toUpperCase() !== 'UPLOAD')
          ) {
            fieldValue =
              typeof value === 'object' && !(value instanceof File)
                ? JSON.parse(JSON.stringify(value))
                : value.toString();
          }

          // Check if the field is a file type
          if (field.type.toUpperCase() === 'FILE' || field.type.toUpperCase() === 'UPLOAD') {
            let files = [];
            if (Array.isArray(value)) {
              files = value;
            } else if (typeof value === 'object' && value !== null) {
              const file = value.file || value;
              if (file instanceof File) {
                files = [
                  {
                    status: 'UPLOADED',
                    // id: field.id,
                    fileName: file.name ,
                  },
                ];
              }
            }
            sectionAttachments[field.id] = files;
          } else {
            sectionValues[field.id] = {
              field,
              value: fieldValue,
            };
          }
        });

        const transformedValues: Record<string, any> = {};
        Object.keys(sectionValues).forEach((key) => {
          const field = section.fields.find((f: any) => f.id === key);
          if (!field || (field.type.toUpperCase() !== 'FILE' && field.type.toUpperCase() !== 'UPLOAD' && key !== 'id')) {
            transformedValues[key] = sectionValues[key]?.value ?? null;
          }
        });

        sectionWiseDataMap[section.id] = transformedValues;

      if (!sectionWiseDataMap[section.id]) {
        sectionWiseDataMap[section.id] = {};
      }

      if (Object.keys(sectionAttachments).length > 0) {
        attachment[section.id] = sectionAttachments;
      }
    });

    // Check for validation errors
    if (Object.keys(formData.errors || {}).length > 0) {
      hasValidationErrors = true;
      console.warn('Saving draft with validation errors:', formData.errors);
    }

    console.log('Form submitted with data:', formData);
    console.log('Formatted sectionWiseDataMap:', sectionWiseDataMap);
    console.log('Attachments:', attachment);
    console.log('Schema:', schema);

    try {
      await saveDraftData(sectionWiseDataMap, attachment, formData, schema);
      setIsProfileUpdated(true);
      if (hasValidationErrors) {
        console.warn('Draft saved with validation errors');
      }
    } catch (error) {
      console.error('Failed to save draft:', error);
      // Optionally show error to user
    }
  };

  const saveDraftData = async (sectionWiseDataMap: any, attachment: any, formData: any, schema: any): Promise<void> => {
    try {
      const formDataObj = new FormData();

      // Add file uploads dynamically based on schema
      schema.sections.forEach((section: any) => {
        section.fields.forEach((field: any) => {
          if (field.type.toUpperCase() === 'FILE' || field.type.toUpperCase() === 'UPLOAD') {
            const fieldValue = formData[field.id];
            if (fieldValue?.file instanceof File) {
              formDataObj.append(field.id, fieldValue.file);
            } else if (fieldValue instanceof File) {
              formDataObj.append(field.id, fieldValue);
            }
          }
        });
      });

      formDataObj.append('sectionWiseDataMapRequest', JSON.stringify(sectionWiseDataMap));
      formDataObj.append('attachment', JSON.stringify(attachment));
      formDataObj.append('draftId', '');

      const response = await axiosInstance.post(endpoints.profile.saveEnterPriceProfile, formDataObj);

      const res: any = response.data;
      if (res.rcode === 200) {
     
        setIsProfileUpdated(true);
        return Promise.resolve();
      } else {
        console.error('API returned error code:', res.rcode);
        return Promise.reject(res);
      }
    } catch (error) {
      console.error('Error saving draft:', error);
      return Promise.reject(error);
    }
  };



  return (
    <>
      <div className="app-container">
        <UserProfileForm
          schema={profileJsonData}
          profileData={profileData}
          onSubmit={handleSubmit}
        />
        <ProfileUpdatedPopup
          isActive={isProfileUpdated}
          onClose={() => setIsProfileUpdated(false)}
          onViewProfile={() => setIsProfileUpdated(false)}
          onGoToDashboard={() => setIsProfileUpdated(false)}
        />
      </div>
    </>
  );
};

export default EditProfile;