"use client";

import styles from "./DocumentDetailPage.module.css";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { documentData } from "../../utilities/model/notes-document.model";
import Button from "../../../../shared/components/Buttons/Button";

const DocumentDetailsPage = () => {
  const location = useLocation();
  const documentToView = location.state?.document as documentData | undefined;
  const navigate = useNavigate();

  if (!documentToView) {
    navigate(-1);
    return null;
  }

  const doc: any = documentToView;

  return (
    <div className={styles.pageContainer}>
      <div className={styles.editButtonWrapper}>
        <Button
        //   onClick={() => {
        //     navigate("/edit-document", {
        //       state: {
        //         document: documentToView,
        //       },
        //     });
        //   }}
        >
          Edit Details
        </Button>
      </div>

      <div className={styles.card}>
        <div className={styles.infoGrid}>
          <div>
            <span className={styles.label}>User Name</span>
            <span className={styles.value}>{doc?.userName || "-"}</span>
          </div>
          <div>
            <span className={styles.label}>Document Name</span>
            <span className={styles.value}>{doc?.documentName || "-"}</span>
          </div>
          <div>
            <span className={styles.label}>File Name</span>
            <span className={styles.value}>{doc?.fileName || "-"}</span>
          </div>
          <div>
            <span className={styles.label}>Date Added</span>
            <span className={styles.value}>
              {doc?.timeStamp
                ? moment.utc(doc.timeStamp).local().format("DD/MM/YYYY")
                : "-"}
            </span>
          </div>
          <div>
            <span className={styles.label}>Time Added</span>
            <span className={styles.value}>
              {doc?.timeStamp
                ? moment.utc(doc.timeStamp).local().format("hh:mm:ss A")
                : "-"}
            </span>
          </div>
          <div style={{ gridColumn: "span 2" }}>
            <span className={styles.label}>Document Description</span>
            <span className={styles.value}>{doc?.documentDescription || "-"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentDetailsPage;