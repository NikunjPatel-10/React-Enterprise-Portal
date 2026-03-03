import React, { useEffect, useState } from "react";
import "./AddDocument.css";
import TextArea from "../../../../shared/components/Inputs/TextArea/TextArea";
import Button from "../../../../shared/components/Buttons/Button";
import FileUploader from "../../../../shared/components/FileUploader/FileUploader";
import Input from "../../../../shared/components/Inputs/Input/Input";
import axiosInstance, { endpoints } from "../../../../utils/axios";
import { documentData } from "../../utilities/model/notes-document.model";
import { base64ToFile } from "../../../../shared/utilities/functions/base64ToFile";
import { getProfileImageFile } from "../../../Customer-Form/utilities/services/customer-form.service";
import { fileTypesList } from "../../utilities/constants";

interface AddDocumentFormProps {
  setEditMode: (editMode: boolean) => void
  singleDocumentData: documentData | null;
  fetchDocuments: () => void;
  currentPage: number;
  setDeleteMode: any;
  approvedId: string | any;
  screenName: string | any
}


const AddDocumentForm = ({
  setEditMode,
  setDeleteMode,
  singleDocumentData,
  fetchDocuments,
  currentPage,
  approvedId,
  screenName
}: AddDocumentFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<any>(null);
  // Field-specific error states
  const [titleError, setTitleError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [fileError, setFileError] = useState("");


  useEffect(() => {
    setTitle("");
    setDescription("");
    setFile(null);
    // Clear all error states
    setTitleError("");
    setDescriptionError("");
    setFileError("");
  }, [setDeleteMode]);


  // set empty value if current page changes
  useEffect(() => {
    setTitle("");
    setDescription("");
    setFile(null);
    // Clear all error states
    setTitleError("");
    setDescriptionError("");
    setFileError("");
  }, [currentPage]);


  /**
   * fetch the document based on a fileMasterId
   */
  useEffect(() => {
    const fetchFile = async () => {
      if (singleDocumentData) {
        try {
          const response = await getProfileImageFile(
            singleDocumentData.fileMastId
          );
          const res = response.data;
          if (res.rcode === 200) {
            const fetchedFile = base64ToFile(
              res?.rdata?.fileBase64,
              res?.rdata?.fileName,
              "application/octet-stream" // generic MIME if unknown
            );
            const objectUrl = URL.createObjectURL(fetchedFile);
            setFile(fetchedFile);
            setPreviewUrl(objectUrl);
          }
        } catch (error) {
          console.error("Error fetching file:", error);
        }
      }
    };


    fetchFile();
  }, [singleDocumentData]);


  /**
   * for update title and description if singleDocumentData is found
   */
  useEffect(() => {
    if (singleDocumentData) {
      setTitle(singleDocumentData.documentName);
      setDescription(singleDocumentData.documentDescription);
    }
  }, [singleDocumentData]);


  const handleFileChange = (fileData: any) => {
    setFile(fileData.selectedFile);
  };


  /**
   * Save or update document data
   * Validates that all required fields are filled
   */
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); // Prevent page reload

    setTitleError("");
    setDescriptionError("");
    setFileError("");
  


    // Validate each field individually
    let hasError = false;


    if (!title || !title.trim()) {
      setTitleError("A document title is required to proceed.");
      hasError = true;
    }


    if (!description || !description.trim()) {
      setDescriptionError("A document description is required to proceed.");
      hasError = true;
    }


    if (!file) {
      setFileError("Please upload a document.");
      hasError = true;
    }


    if (hasError) {
      return;
    }


    const formData: any = new FormData();
    formData.append(
      "documentId",
      singleDocumentData ? singleDocumentData.documentId : null
    );
    formData.append("resource", screenName ?? "");
    formData.append("resourceId", approvedId ?? "");
    formData.append("documentName", title);
    formData.append("documentDescription", description);
    formData.append("document", file);


    try {
      setIsLoading(true);
      const response = await axiosInstance.post(
        endpoints.document.saveAndUpdate,
        formData
      );
      const res = response?.data;
      console.log("res", res)
      if (res.rcode === 200) {
        setIsLoading(false);
        fetchDocuments();
        // Reset form
        setEditMode(false);
        setTitle("");
        setDescription("");
        setFile(null);
        setPreviewUrl(null);
        // Clear all error states
        setTitleError("");
        setDescriptionError("");
        setFileError("");
        setTimeout(() => {
          document.activeElement.blur();   
          const form = e.target; 
          const firstInput = form.querySelector(
            "input, select, textarea"
          );
      
          if (firstInput) {
            firstInput.focus(); 
          }
        }, 0);
      }
      if (res.rcode !== 200) {
        setIsLoading(false);
      }

    } catch (error: any) {
      setIsLoading(false);
    }
  };


  return (
    <form className={`add-document-form ${singleDocumentData ? 'edit-mode' : ''}`} onSubmit={handleSubmit}>
      <h3 className="form-title">
        {singleDocumentData ? "Edit Document" : "Add Document"}
      </h3>


      <Input
        placeholder="Document title"
        value={title}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
          setTitle(e.target.value);
          // Clear error when user starts typing
          if (titleError) setTitleError("");
        }}
        errorMessage={titleError}
        autoFocus={true}
      />
      <TextArea
        maxLength={null}
        placeholder="Write your document here"
        style={{ height: "110px" }}
        value={description}
        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => {
          setDescription(e.target.value);
          // Clear error when user starts typing
          if (descriptionError) setDescriptionError("");
        }}
        errorMessage={descriptionError}
      />
      <FileUploader
        maxSizeInBytes={null}
        acceptedFileTypes={fileTypesList}
        onChange={(fileData: any) => {
          handleFileChange(fileData);
          // Clear error when user selects a file
          if (fileError) setFileError("");
        }}
        value={file ? { file, previewUrl } : null}
        url={previewUrl}
      />
      {fileError && <p className="text-input-error">{fileError}</p>}
      <div className="footer">
        <Button
          type="submit"
          variant="primary"
      
        >
          {singleDocumentData ? "Update Document" : "Save Document"}
        </Button>
      </div>
    </form>
  );
};

export default AddDocumentForm;