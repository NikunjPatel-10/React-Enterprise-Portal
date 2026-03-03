
import React from "react";
import styles from "./ActionsSidePanel.module.css";
import { AddCircular, AddCircular2, AddDocument, ArrowExport, Download, edit, ExportIcon, Filter, RefreshCircle } from "../utilities/assets/shared.assets";

interface ActionsSidePanelProps {
  onExport?: () => void;
  onShare?: () => void;
  onShareEntry?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
  onAddNote?: () => void;
  onAddDocument?: () => void;
  onAddTags?: () => void;


}

const ActionsSidePanel: React.FC<ActionsSidePanelProps> = ({
  onExport,
  onShare,
  onShareEntry,
  onDownload,
  onPrint,
  onAddNote,
  onAddDocument,
  onAddTags
}) => {
  return (
  <div className={styles.wrapper}>
  
  {onExport && (
    <div className={styles.btnWrapper}>
      <button title="Export" type="button" className={styles.actionBtn} onClick={onExport}>
        <img src={ExportIcon} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Export</span>
    </div>
  )}

  {onShare && (
    <div className={styles.btnWrapper}>
      <button title="Share" type="button"  className={styles.actionBtn} onClick={onShare}>
        <img src={ArrowExport} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Share</span>
    </div>
  )}


  {onShareEntry && (
    <div className={styles.btnWrapper}>
      <button title="Share Entry" type="button"  className={styles.actionBtn} onClick={onShareEntry}>
        <img src={RefreshCircle} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Share Entry</span>
    </div>
  )}


  {onDownload && (
    <div className={styles.btnWrapper}>
      <button title="Download" type="button"  className={styles.actionBtn} onClick={onDownload}>
        <img src={Download} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Download</span>
    </div>
  )}

   {onAddNote && (
    <div className={styles.btnWrapper}>
      <button title="Add Note" type="button"  className={styles.actionBtn} onClick={onAddNote}>
        <img src={edit} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Add Notes</span>
    </div>
  )}
  
   {onAddDocument  && (
    <div className={styles.btnWrapper}>
      <button title="Add Document" type="button"  className={styles.actionBtn} onClick={onAddDocument}>
        <img src={AddDocument} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Add Documents</span>
    </div>
  )}
 {onAddTags && (
    <div className={styles.btnWrapper}>
      <button title="Add Tags" type="button"  className={styles.actionBtn} onClick={onAddTags}>
        <img src={AddCircular2} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Add Tags</span>
    </div>
  )}
  {onPrint && (
    <div className={styles.btnWrapper}>
      <button  title="Print" type="button"  className={styles.actionBtn} onClick={onPrint}>
        <img src={Filter} className={styles.icon} />
      </button>
      <span className={styles.actionPanelToolTip}>Print</span>
    </div>
  )}

</div>

  );
};

export default ActionsSidePanel;
