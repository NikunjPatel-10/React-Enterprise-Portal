import React, { useEffect, useRef, useState } from 'react';
import './FileInput.css';
import { Camera, Gallery } from '../../../utilities/assets/shared.assets';
import { FormField } from '../../../utilities/model/form.model';

interface FileUploaderProps {
  acceptedFileTypes: string[];
  maxSizeInBytes?: number;
  url?: string;
  errorMessage?: any;
  onChange?: (value: any) => void;
  onUploadSuccess?: (file: File | null) => void;
  field?: FormField;
  value?: File | { file: File; previewUrl?: string } | null;
}

const FileInput: React.FC<FileUploaderProps> = ({
  acceptedFileTypes,
  maxSizeInBytes = 5 * 1024 * 1024,
  onUploadSuccess,
  field,
  value,
  url,
  onChange,
  errorMessage,
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const labelRef = useRef<HTMLLabelElement>(null);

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
      } else if (typeof value === 'object' && value.file) {
        setFile(value.file);
        setPreviewUrl(value.previewUrl || null);
      }
    } else {
      setFile(null);
      setPreviewUrl(null);
    }
  }, [value]);

  // Auto-focus the label on mount
  useEffect(() => {
    if (labelRef.current) {
      labelRef.current.focus();
    }
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const fileName = selectedFile.name.toLowerCase();
    const fileExt = "." + fileName.split(".").pop();

    // STRICT dynamic file type validation
    if (
        !acceptedFileTypes
            .map(type => type.toLowerCase())
            .includes(fileExt)
    ) {
      setError(
          `Only ${acceptedFileTypes.join(", ").toUpperCase()} files are allowed`
      );
      event.target.value = "";
      return;
    }

    //  STRICT file size validation
    const maxAllowedSize =
        maxSizeInBytes ??
        Number(
            field?.validations?.find(v => v.type === "fileSize")?.value
        );

    if (maxAllowedSize && selectedFile.size > maxAllowedSize) {
      setError(
          field?.validations?.find(v => v.type === "fileSize")?.message ||
          "File size exceeded"
      );
      event.target.value = "";
      return;
    }

    // ACCEPT FILE
    setPreviewUrl(null);
    setError(null);
    setFile(selectedFile);

    onChange?.({ selectedFile });
    onUploadSuccess?.(selectedFile);
  };


  return (
    <div className="text-input-contain-wrapper">
      <div className="file-input-wrapper">
        <div className="image-wrapper">
          {url && !file ?(
              <img src={url} alt="Profile" className="profile-image" />
          ) : previewUrl ? (
              <img src={previewUrl} alt="Profile" className="profile-image" />
          ): file ? (
              <img src={URL.createObjectURL(file)} alt="Profile" className="profile-image" />
          ) : (
              <img
                  src={Gallery}
                  alt="Default"
                  className="w-24 h-24 rounded-full object-cover border-2 border-gray-300"
              />
          )}
          <label
            htmlFor={field?.id}
            className="upload-label"
            tabIndex={0}
            ref={labelRef}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            role="button"
            aria-label="Upload file"
          >
            <img src={Camera} alt="Upload" />
          </label>
        </div>
        <input
          id={field?.id}
          name={field?.id}
          className="hidden-input"
          type="file"
          ref={fileInputRef}
          accept={acceptedFileTypes.join(',')}
          onChange={handleFileSelect}
          hidden
        />
      </div>
      {(error || errorMessage) && (
        <p className="text-input-error" style={{ paddingTop: '5px' }}>
          {errorMessage ?? error}
        </p>
      )}
    </div>
  );
};

export default FileInput;