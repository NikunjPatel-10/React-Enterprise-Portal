"use client";

import React from "react";
import "./EmptyTable.css";
import { EmptyBox } from "../../utilities/assets/shared.assets";
import { STRINGS } from "../../../core/utilities/constants/strings";

interface EmptyTableProps {
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  tableHeight?:number
}

const EmptyTable: React.FC<EmptyTableProps> = ({
  title = STRINGS.NO_RECORDS_FOUND,
  description = STRINGS.NO_RECORDS_FOUND_DESC,
tableHeight,
}) => {
  return (
    <div className="empty-state" style={{height: `${tableHeight}px`}}>
      <div className="empty-icon">{<span><img className="empty-icon" src={EmptyBox} alt="No Data"/></span>}</div>
      <h3 className="empty-title">{title}</h3>
      <p className="empty-description">{description}</p>
    </div>
  );
};

export default EmptyTable;
