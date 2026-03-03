
import { useEffect, useRef, useState } from "react";
import "./CategoryListTable.css";
import CategoryListTableRow from "./CategoryListTableRow/CategoryListTableRow";
import EmptyTable from "../../../../../shared/components/EmptyTable/EmptyTable";
import { SortOrder } from "../../../../../core/utilities/enums/core.enum";
import { sortUpArrow, sortDownArrow } from "../../../../../shared/utilities/assets/shared.assets";



interface DashboardTableProps {
  categoryListData:any
  loading: boolean;
  onSortChange:(sort : string)=> void,
  setSortBy?: (sort: string) => void;
  onRefreshApi:any,
}

const CategoryListTable = ({
  categoryListData,
  loading,
  onSortChange,
                         onRefreshApi,setSortBy
}: DashboardTableProps) => {

  const tableHeaders = [
    "",
    "Category Name",
    "Category Code",
    "Status",
    "Description",
    "CategoryName Hierarchy",
    "Created At", 
    "Created By",
    "Updated At",
    "Updated By"
  ];

  const rowRefs = useRef<(HTMLTableRowElement | null)[]>([]); // Refs for each row
  const [rowHeights, setRowHeights] = useState<number[]>([]); // Heights of each row
  const [checked, setChecked] = useState<{ sort: string }>({ sort: SortOrder.DESC });
  const [checkedOnUpdatedAt, setCheckedOnUpdatedAt] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedTcsName, setCheckedTcsName] = useState<{ sort: string }>({sort: SortOrder.DESC});
  const [checkedPercentage, setCheckedPercentage] = useState<{ sort: string }>({sort: SortOrder.DESC});
  //This useEffect updates the row heights state
  useEffect(() => {
    const newHeights = rowRefs.current.map((row) => row?.offsetHeight || 0);
    setRowHeights(newHeights);
  }, [categoryListData]); // update when data changes

  const handleSort = (field: string, setter: any, state: any) => {
    const newOrder = state.sort === SortOrder.ASC ? SortOrder.DESC : SortOrder.ASC;

    onSortChange?.(newOrder);
    setSortBy?.(field);
    setter({ sort: newOrder });
  };

  const handleSortClick = () =>
      handleSort("createdAt", setChecked, checked);

  const handleSortClickOnUpdatedAt = () =>
      handleSort("updatedAt", setCheckedOnUpdatedAt, checkedOnUpdatedAt);

  const handleSortClickOnTcsName = () =>
      handleSort("categoryCode", setCheckedTcsName, checkedTcsName);


  const handleSortClickOnPercentage = () =>
      handleSort("categoryName", setCheckedPercentage, checkedPercentage);




  return (
       <div id="table-wrapper" className="table-section">
      <table className="data-table">
        <thead>
          <tr>
            {tableHeaders.map((header) => (
              <th key={header}>
                <div className={header === "Created At" || header === "Updated At" || header === "Category Name" || header === "Category Code" ? "updatedAt-sort" :''}>

                  {header}
                  {header === "Created At" && (
                      <button className="icon-button" onClick={handleSortClick}>
                        <img
                            src={checked.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                            height={25}
                            alt="Sort" />
                      </button>
                  )} {header === "Updated At" && (
                    <button className="icon-button" onClick={handleSortClickOnUpdatedAt}>
                      <img
                          src={checkedOnUpdatedAt.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                          height={25}
                          alt="Sort" />
                    </button>
                )} {header === "Category Name" && (
                    <button className="icon-button" onClick={handleSortClickOnPercentage}>
                      <img
                          src={checkedPercentage.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                          height={25}
                          alt="Sort" />
                    </button>
                )} {header === "Category Code" && (
                    <button className="icon-button" onClick={handleSortClickOnTcsName}>
                      <img
                          src={checkedTcsName.sort === SortOrder.ASC ? sortUpArrow : sortDownArrow}
                          height={25}
                          alt="Sort" />
                    </button>
                )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categoryListData && categoryListData.length >0 ?
          categoryListData.map((category, index) => (
            <CategoryListTableRow
              key={category.categoryId}
              category={category}
              index={index}
              setCategoryData={categoryListData}
              ref={(el) => (rowRefs.current[index] = el)}
              onRefreshApi={onRefreshApi}
            />
            
          ))
          :
          <tr>
          <td colSpan={tableHeaders.length} className="noData">
            <EmptyTable/>
          </td>
        </tr>
        }
        </tbody>
      </table>
  </div>
  );
};

export default CategoryListTable;
