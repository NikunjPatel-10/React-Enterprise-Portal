import React, { useState, useRef, useEffect } from "react";
import styles from "./Pagination.module.css";
import { ArrowLeft, ArrowRightColored } from "../../utilities/assets/shared.assets";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  rowsPerPage: number;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rows: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
}) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [openUpward, setOpenUpward] = useState(false);
  const selectWrapperRef = useRef<HTMLDivElement>(null);
const isDisabled = totalPages <= 0;

  const renderPageButtons = () => {
    const buttons = [];
  //  Handle case when there are no pages (totalPages <= 0)
  if (totalPages <= 0) {
    buttons.push(
      <button
        key={1}
        className={`${styles.paginationNumber} ${currentPage === 1 ? styles.active : ""}`}
        onClick={() => onPageChange(1)}
      >
        1
      </button>
    );
    return buttons;
  }

    let showedLeftEllipsis = false;
    let showedRightEllipsis = false;

    for (let i = 1; i <= totalPages; i++) {
      const isFirst = i === 1;
      const isLast = i === totalPages;
      const isNearCurrent = Math.abs(i - currentPage) <= 1;

      if (isFirst || isLast || isNearCurrent) {
        buttons.push(
          <button
            key={i}
            className={`${styles.paginationNumber} ${currentPage === i ? styles.active : ""}`}
            onClick={() => onPageChange(i)}
          >
            {i}
          </button>
        );
      } else if (i < currentPage && !showedLeftEllipsis && i > 1) {
        buttons.push(
          <span key="left-ellipsis" className={styles.paginationEllipsis}>
            ...
          </span>
        );
        showedLeftEllipsis = true;
      } else if (i > currentPage && !showedRightEllipsis && i < totalPages) {
        buttons.push(
          <span key="right-ellipsis" className={styles.paginationEllipsis}>
            ...
          </span>
        );
        showedRightEllipsis = true;
      }
    }

    return buttons;
  };

  const rowOptions = [25, 50, 75, 100];

  useEffect(() => {
    if (isDropdownOpen && selectWrapperRef.current) {
      const rect = selectWrapperRef.current.getBoundingClientRect();
      const dropdownHeight = rowOptions.length * 40; // Approximate height: 40px per option
      const spaceBelow = window.innerHeight - rect.bottom;
      const spaceAbove = rect.top;

      // Open upward if there's not enough space below but enough above
      setOpenUpward(spaceBelow < dropdownHeight && spaceAbove > dropdownHeight);
    }
  }, [isDropdownOpen]);
  
useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isDropdownOpen && selectWrapperRef.current && !selectWrapperRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <div className={styles.paginationContainer}>
      {/* Rows Per Page Selector */}
<div className={styles.rowsSelector}>
  <span>Number of rows</span>
  <div
    className={`${styles.selectWrapper} ${isDisabled ? styles.disabled : ""}`}
    ref={selectWrapperRef}
  >
    <div
      className={styles.selectToggle}
      onClick={() => {
        if (!isDisabled) setIsDropdownOpen(!isDropdownOpen);
      }}
      title="Rows per page"
    >
      {rowsPerPage}
    </div>
    {!isDisabled && isDropdownOpen && (
      <ul className={`${styles.selectDropdown} ${openUpward ? styles.openUpward : ""}`}>
        {rowOptions.map((rows) => (
          <li
            key={rows}
            className={`${styles.selectOption} ${rows === rowsPerPage ? styles.selected : ""}`}
            onClick={() => {
              onRowsPerPageChange(rows);
              setIsDropdownOpen(false);
            }}
          >
            {rows}
          </li>
        ))}
      </ul>
    )}
  </div>
</div>


      {/* Page Controls */}
      <div className={styles.paginationControls}>
        <button
          className={`${styles.paginationArrow} ${styles.prev}`}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          title="Previous Page"
        >
          <img height={24} src={ArrowLeft} alt="Prev" />
        </button>

        {renderPageButtons()}

        <button
          className={`${styles.paginationArrow} ${styles.next}`}
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages || totalPages === 0}
          title="Next Page"
        >
          <img height={24} src={ArrowRightColored} alt="Next" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;