import React, { useRef } from "react";
import "./ImageUploader.css";
import { Plus, Delete } from "../../utilities/assets/shared.assets";

interface ImageUploaderProps {
  id: string;
  image?: File | null;
  isThumbnail: boolean;
  onImageSelect: (id: string, file: File) => void;
  onImageDelete: (id: string) => void;
  onThumbnailSelect: (id: string) => void;
  label?: string;
  disabled: boolean
  accept: string[]
}

const ImageUploader: React.FC<ImageUploaderProps> = ({
  id,
  image,
  isThumbnail,
  onImageSelect,
  onImageDelete,
  onThumbnailSelect,
  label,
  disabled,
  accept
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelect(id, file);
    }
  };

  const handleDelete = () => {
    onImageDelete(id);
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Clear file input
    }
  };


  const fileUploaderHandler = (e:any) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInputRef.current?.click();
    }
  }

  return (

    <div className="image-uploader" >
      <div className="image-uploader-box" tabIndex={0} onKeyDown={fileUploaderHandler}>
        {!image ? (
          <div className="upload-placeholder" onClick={() => fileInputRef.current?.click()}  >
            <img src={Plus} alt="add" width={24} height={24} />
            <input
              type="file"
              accept={accept ? accept : "image/*" }
              ref={fileInputRef}
              onChange={handleFileChange}
             
              style={{ display: "none" }}
              disabled={disabled}
            />
          </div>
        ) : (
          <div className="uploaded-image-wrapper">
            {isThumbnail && <div className="star-badge">★</div>}
            <img
              src={URL.createObjectURL(image)}
              alt="preview"
              className="uploaded-image"
              onClick={() => fileInputRef.current?.click()}
            />
            {disabled !== true && <button className="delete-image-btn" onClick={handleDelete}>
              <img src={Delete} alt="delete" width={24} height={24} />
            </button>
            }
            {/* {!isThumbnail && (
            <button
            type="button"
              className="make-thumbnail-btn"
              onClick={() => onThumbnailSelect(id)}
            >
              Make thumbnail
            </button>
          )} */}
            <input
              type="file"
              accept={accept ? accept : "image/*" }
              ref={fileInputRef}
              onChange={handleFileChange}
              style={{ display: "none" }}
              disabled={disabled}
            />
          </div>
        )}
      </div>
    </div>

  );
};

export default ImageUploader;