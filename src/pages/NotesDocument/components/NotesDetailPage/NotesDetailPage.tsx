"use client";

import styles from "./NotesDetailPage.module.css";
import { useLocation, useNavigate } from "react-router-dom";
import moment from "moment";
import { notesData } from "../../utilities/model/notes-document.model";
import Button from "../../../../shared/components/Buttons/Button";

const NotesDetailPage = () => {
  const location = useLocation();
  const noteToView = location.state?.note as notesData | undefined;
  const navigate = useNavigate();

  if (!noteToView) {
    navigate(-1);
    return null;
  }

  const note: any = noteToView;

  return (
        <div className={styles.pageContainer}>
      <div className={styles.editButtonWrapper}>
        <Button
        //   onClick={() => {
        //     navigate('-1', {
        //       state: {
        //         note: noteToView,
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
            <span className={styles.value}>{note?.userName || "-"}</span>
          </div>
          <div>
            <span className={styles.label}>Created At</span>
            <span className={styles.value}>
              {note?.timeStamp
                ? moment.utc(note.timeStamp).local().format("DD/MM/YYYY")
                : "-"}{''} {moment.utc(note.timeStamp).local().format("hh:mm:ss A")}
            </span>
          </div>
          <div>
            <span className={styles.label}>Updated At</span>
            <span className={styles.value}>
              {note?.timeStamp
               ? moment.utc(note.timeStamp).local().format("DD/MM/YYYY")
                : "-"}{''} {moment.utc(note.timeStamp).local().format("hh:mm:ss A")}
            </span>
          </div>
            <div >
            <span className={styles.label}>Resource</span>
            <span className={styles.value}>{note?.resource || "-"}</span>
          </div>
          <div style={{ gridColumn: "span 2" }}>
            <span className={styles.label}>Note Details</span>
            <span className={styles.value}>{note?.noteDetail || "-"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotesDetailPage;