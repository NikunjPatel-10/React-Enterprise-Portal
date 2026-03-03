import React, { useState } from "react";
import {PROFILE } from "../../../../../shared/utilities/assets/shared.assets";
import './AddBarCodesTable.css'
import { KeyValueRow, TableHeader } from "../AddBarCodesPopup";
import Button from "../../../../../shared/components/Buttons/Button";
import AddBarCodesTableRow from "./AddBarCodesTableRow";

interface ProductSchema {
  categoryName: string;
  subCategoryName: string;
  productName: string;
  stockEffect: boolean;
  productId: string;
}

interface ProductEntry {
  product: ProductSchema;
  quantity: string;
  netRate: string;
  totalAmount: string;
  source: "manual";
} 
 const products: ProductSchema[] = [
    {
      categoryName: "Electronics",
      subCategoryName: "Mobile Phones",
      productName: "iPhone 14 Pro",
      stockEffect: true,
      productId: "PROD001",
    },
    {
      categoryName: "Home Appliances",
      subCategoryName: "Kitchen",
      productName: "Microwave Oven",
      stockEffect: false,
      productId: "PROD002",
    },
    {
      categoryName: "Furniture",
      subCategoryName: "Living Room",
      productName: "Wooden Coffee Table",
      stockEffect: true,
      productId: "PROD003",
    },
    {
      categoryName: "Stationery",
      subCategoryName: "Office Supplies",
      productName: "A4 Paper Pack",
      stockEffect: true,
      productId: "PROD004",
    },
    {
      categoryName: "Writing Instruments",
      subCategoryName: "Luxury Pens > Ballpoint Pens",
      productName: "Pen",
      stockEffect: true,
      productId: "PDCTID003",
    },
    {
      categoryName: "Fashion",
      subCategoryName: "Men's Clothing",
      productName: "Denim Jacket",
      stockEffect: false,
      productId: "PROD005",
    },
  ]; 
interface BarCodeEditableTableProps {
  headers: TableHeader[];
  rows: KeyValueRow[];
  onAddRow: () => void;
  onUpdateRow: (id: string, field: "key" | "value", val: any) => void;
  onDeleteRow: (id: string) => void;
  onCancle: () => void;
  onSave: () => void;
}

const AddBarCodesTable: React.FC<BarCodeEditableTableProps> = ({
  headers,
  rows,
  onAddRow,
  onUpdateRow,
  onDeleteRow,
  onCancle,
  onSave,
}) => {

 const [selectedProduct, setSelectedProduct] = useState<ProductSchema | null>(
    null
  );

  const handleProductSelect = (selectedValue: string) => {
    const product = products.find((p) => p.productId === selectedValue) || null;
    setSelectedProduct(product);
  };


  return (
    <div className="stock-table-wrapper">
      {/* Actions */}
      <div className="table-actions">
       
                                 <div className="savedProductProfileDetail">
                         
                                  <div className="savedProductDetail">
                                    <div >

                                      <img
                                      src={PROFILE}
                                 
                                      style={{
                                        width: "45px",
                                        marginRight: "10px",
                                        borderRadius: "999px",
                                      }}
                                    />
                                    <div className="categoryTitleWrapper">
                                      <div className="productTitle">
                                       iPhone 14 Pro | PROD001
                                      </div>
                                      <div className="categoryTitle">
                                       { "Electronics > Mobile Phones"}
                                      </div>
                                    </div>
                                 
                                    </div>
                  
                                    <div style={{ color: "green", fontWeight: "600" , textWrap : "nowrap"}}>
                                      In Stock
                                    </div>
                              </div> 
                                </div> 



                   
                              </div>

      {/* Table */}
      <div className="stock-table-section">
        <table className="stock-table">
          <thead>
            <tr>
              <th style={{ width: "55%" }}>BarCodes</th>
              {/* <th style={{ width: "5%" }}></th> */}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <AddBarCodesTableRow
                key={row.clientId}
                row={row}
                headers={headers}
                onChange={onUpdateRow}
                onDelete={onDeleteRow}
              />
            ))}
          </tbody>
        </table>

        {rows.length === 0 && <p className="no-data">No data</p>}
      </div>

      {/* Summary */}
      <div className="table-summary-footer">
        <span className="summary-count">
          {/* {rows.length} row{rows.length !== 1 ? "s" : ""} */}
        </span>
        <div className="footer-actions">
          <Button
            variant="primary"
            onClick={onSave}
          >
            Save
          </Button>
      </div>
       </div>
    </div>
  );
};

export default AddBarCodesTable