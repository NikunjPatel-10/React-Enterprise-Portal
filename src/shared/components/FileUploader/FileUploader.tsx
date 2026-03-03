import React, { useRef, useState, useEffect } from "react";
import "./FileUploader.css";
import {
  Delete,
  Excel,
  JPEG,
  PDF,
  PNG,
  UploadIcon,
  Eye,
  Download
} from "../../utilities/assets/shared.assets";
import { FormField } from "../../utilities/model/form.model";
import { getProfileImageFile } from "../../utilities/services/shared.service";
import { base64ToFile } from "../../utilities/functions/base64ToFile";

interface FileUploaderProps {
  acceptedFileTypes: string[];
  maxSizeInBytes?: number | null;
  url?: string;
  errorMessage?: any;
  onChange?: (value: any) => void;
  onUploadSuccess?: (file: File | null) => void;
  field?: FormField;
  value?: File | { file: File; previewUrl?: string } | null;
}

const FileUploader = ({
  acceptedFileTypes,
  maxSizeInBytes = 5 * 1024 * 1024,
  onUploadSuccess,
  field,
  value,
  url,
  onChange,
  errorMessage,
}: FileUploaderProps) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Set preview from url if provided
  useEffect(() => {
    if (url) {
      setPreviewUrl(url);
    }
  }, [url]);

  // Handle controlled value prop
  useEffect(() => {
    if (value) {
      if (value instanceof File) {
        setFile(value);
        setPreviewUrl(null);
      } else if (typeof value === "object" && value.file) {
        setFile(value.file);
        setPreviewUrl(value.previewUrl || null);
      }
    } else {
      setFile(null);
      setPreviewUrl(null);
    }
  }, [value]);

  useEffect(() => {
          getFileApi(value).then(r => console.log("r", r));
      }, [value]);
  
  const getFileApi = async (val: any) => {
          if (val) {
              if (typeof val !== "string") {
                  console.log("It's a object");
              } else {
                  console.log("It's an string");
                  if(val !== 'null'){
                      try {
                          const response = await getProfileImageFile(value);
                          const res = response.data;
                          if (res.rcode === 200) {
                              const profileFile = base64ToFile(
                                  res?.rdata?.fileBase64,
                                  res?.rdata?.fileName,
                                  "image/jpeg"
                              );
                              setPreviewUrl(URL.createObjectURL(profileFile));
                          }
                      } catch (error) {
                          console.log(error);
                      }
                  }
              }
          }
      }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const fileName = selectedFile.name.toLowerCase();
    const fileExt = "." + fileName.split(".").pop();

    // ✅ STRICT dynamic extension validation
    if (!acceptedFileTypes.map(t => t.toLowerCase()).includes(fileExt)) {
      setError(
          `Only ${acceptedFileTypes.join(", ").toUpperCase()} files are allowed`
      );
      event.target.value = "";
      return;
    }

    // ✅ file size validation
    const fileSizeValidation = field?.validations?.find(
        (data) => data.type === "fileSize"
    );

    if (
        maxSizeInBytes !== null &&
        selectedFile.size > maxSizeInBytes
    ) {
      setError(fileSizeValidation?.message || "File size exceeded");
      event.target.value = "";
      return;
    }

    // ✅ ACCEPT FILE
    setFile(selectedFile);
    setPreviewUrl(null);
    setError(null);

    onChange?.({ selectedFile });
    onUploadSuccess?.(selectedFile);
  };


  const handleRemove = () => {
    setFile(null);
    setPreviewUrl(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    onChange?.(null);
    onUploadSuccess?.(null);
  };

  const fileUploaderHandler = (e:any) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInputRef.current?.click();
      }
    }

  const fileRemoveHandler =    (e:any) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleRemove();
    }
  }

  const getFileIcon = (filename: string) => {
    const ext = filename.split(".").pop()?.toLowerCase();
    switch (ext) {
      case "pdf":
        return PDF;
      case "jpg":
      case "jpeg":
        return JPEG;
      case "png":
        return PNG;
      case "xls":
      case "xlsx":
        return Excel;
      default:
        return UploadIcon;
    }
  };


  return (
    <div className="file-uploader">
      {url && !file ? (
        <label
          className="upload-box"
          tabIndex={0}
          onKeyDown={fileUploaderHandler

        }
          role="button"
          aria-label="Upload file"
        >
          <input
            type="file"
            ref={fileInputRef}
            accept={acceptedFileTypes.join(",")}
            onChange={handleFileSelect}
            hidden
          />
          <span className="suggestional-text" >
            You can view or download the document:
          </span>
          <div className="file-url-container">
            <div className="">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="file-url-link"
                style={{ paddingRight: "10px" }}
                tabIndex={0}
                aria-label="View document"
              >
                <img src={Eye} alt="view" className="action-icon" />
              </a>
              <a
                href={url}
                download
                className="file-download-link"
                tabIndex={0}
                aria-label="Download document"
              >
                <img src={Download} alt="download" className="action-icon" />
              </a>
            </div>
          </div>
        </label>
      ) : previewUrl ? (
          <label
              className="upload-box"
              tabIndex={0}
              onKeyDown={fileUploaderHandler

              }
              role="button"
              aria-label="Upload file"
          >
            <input
                type="file"
                ref={fileInputRef}
                accept={acceptedFileTypes.join(",")}
                onChange={handleFileSelect}
                hidden
            />
            <span className="suggestional-text" >
            You can view or download the document:
          </span>
            <div className="file-url-container">
              <div className="">
                <a
                    href={previewUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="file-url-link"
                    style={{ paddingRight: "10px" }}
                    tabIndex={0}
                    aria-label="View document"
                >
                  <img src={Eye} alt="view" className="action-icon" />
                </a>
                <a
                    href={previewUrl}
                    download
                    className="file-download-link"
                    tabIndex={0}
                    aria-label="Download document"
                >
                  <img src={Download} alt="download" className="action-icon" />
                </a>
              </div>
            </div>
          </label>
      ): (
        <>
          {!file ? (
            <label
              className="upload-box"
              tabIndex={0}
              onKeyDown={fileUploaderHandler}
              role="button"
              aria-label="Upload file"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept={acceptedFileTypes.join(",")}
                onChange={handleFileSelect}
                hidden
              />
              <div className="upload-content">
                <img src={UploadIcon} alt="upload" className="upload-icon" />
                <span>{field ? field.placeholder : ""}</span>
              </div>
            </label>
          ) : (
            <div className="selected-file-info">
              <img
                src={getFileIcon(file.name)}
                alt="file"
                className="file-icon"
              />
              <div className="selected-file-details">
                <div className="selected-file-name">{file.name}</div>
                <div className="selected-file-size">
                  {(file.size / 1024 / 1024).toFixed(2)} MB
                </div>
              </div>
              <img
                src={Delete}
                alt="delete"
                className="delete-icon"
                onClick={handleRemove}
                tabIndex={-1}
                role="button"
                aria-label="Remove file"
                onKeyDown={fileRemoveHandler}
              />
            </div>
          )}
          {(error || errorMessage) && (
            <p className="text-input-error" style={{ paddingTop: "5px" }}>
              {errorMessage ?? error}
            </p>
          )}
        </>
      )}
    </div>
  );
};

export default FileUploader;
