import React, { useState, useEffect, useRef, useMemo } from "react";
import styles from "./AddProductPopup.module.css";
import AddProductDetailsTable from "./AddProductDetailsTable/AddProductDetailsTable";
import { CloseCircle } from "../../../../../../shared/utilities/assets/shared.assets";
import {
  IProductCalculationRequest,
  IProductContextPayload,
} from "./utilities/models/productDetail.model";
import { ProductLineItem } from "../../../../../../store/ProductLineItemsContext";
import {
  getProductContextDetailsAPI,
  getProductTaxationCalculationResultAPI,
} from "../../../../../../pages/SalesTransection/services/addProduct.service";
import ProductSearchableSelectInput from "../../../../../../pages/SalesTransection/components/ProductSearchableSelectInput/ProductSearchableSelectInput";
import { useDispatch } from "react-redux";
import { setCalculation } from "../../../utilities/slices/taxationCalculationSlice";
import { useSelector } from "react-redux";
import { setProductEntries } from "../../../utilities/slices/transactionFormSlice";
import {
  getAllCategoryDDL,
  getAllProductDDL,
  getFileApi,
} from "../../../../../../pages/ProductSetup/services/product.service";
import {
  getInitials,
  getNameColor,
} from "../../../../../../core/utilities/constants/core.constant";
export interface TableHeader {
  key: string;
  label: string;
  type?: "text" | "number" | "email" | "tel" | "date" | "select";
  options?: { label: string; value: string }[];
}
export interface KeyValueRow {
  clientId: string;
  key: string;
  value: any;
  type?: TableHeader["type"];
  options?: TableHeader["options"];
}
interface KeyValueEditorPopupProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  invoiceDetails?: any;
  resourceId?: any;
  screenName?: string;
  selectedLineItem?: ProductLineItem;
}
const AddProductDetailsPopup: React.FC<KeyValueEditorPopupProps> = ({
  isOpen,
  onClose,
  title = "Edit Details",
  resourceId,
  invoiceDetails,
  screenName,
  selectedLineItem,
}) => {
  if (!isOpen) return null;
  const dispatch = useDispatch();
  const popupRef = useRef<HTMLDivElement>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [products, setProducts] = useState<any>([]);
  const [productContextResponse, setProductContextResponse] =
    useState<any>(null);
  const transactionFormData = useSelector(
    (state: any) => state.transactionFormData
  );
  const [categories, setCategories] = useState<any[]>([]);
  const [productImageBlobs, setProductImageBlobs] = useState<Map<string, Blob>>(
    new Map()
  );
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch categories
        const catRes = await getAllCategoryDDL({
          searchParam: "",
          page: 1,
          pageSize: 100,
          isActive: true,
        });
        if (catRes.data.rcode === 200) {
          setCategories(catRes.data.rdata || []);
        }

        // Fetch products
        const prodRes = await getAllProductDDL({
          includeInactive: "false",
          sort: "ASC",
          barcode: "",
        });
        if (prodRes.data.rcode === 200) {
          setProducts(prodRes.data.rdata || []);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };

    fetchData();
  }, []);
  // Map category names to their hierarchies
  const categoryMap = useMemo(() => {
    const map = new Map();
    categories.forEach((cat) => {
      map.set(cat.displayValue, cat.categoryNameHierarchy);
    });
    return map;
  }, [categories]);

  // Fetch and cache blobs when products load or change
  useEffect(() => {
    const fetchProductImages = async () => {
      const newBlobs = new Map<string, Blob>();

      for (const product of products) {
        if (product.primaryImageId) {
          try {
            const blob = await getFileApi(product.primaryImageId); // assuming it returns Blob or Promise<Blob>
            newBlobs.set(product.id, blob);
          } catch (error) {
            console.warn(
              `Failed to load image for product ${product.id}`,
              error
            );
          }
        }
      }

      setProductImageBlobs(newBlobs);
    };

    if (products.length > 0) {
      fetchProductImages();
    }
  }, [products]);

  // Map product IDs to object URLs
  const productImageUrls = useMemo(() => {
    const urls = new Map<string, string>();

    productImageBlobs.forEach((blob, productId) => {
      // Only creating URL if it's a valid Blob instance
      if (blob instanceof Blob) {
        urls.set(productId, URL.createObjectURL(blob));
      }
      // If not a Blob skips
    });

    return urls;
  }, [productImageBlobs]);

  //Cleanup object URLs when component unmounts or blobs change
  useEffect(() => {
    return () => {
      productImageUrls.forEach((url) => {
        URL.revokeObjectURL(url);
      });
    };
  }, [productImageUrls]);

  // Function to get object URL based on product ID
  const getProductImageSrc = (productId: string) => {
    return productImageUrls.get(productId) || null; // fallback
  };

  const getProductContextDetails = async (productId: string) => {
    const productContextPayload: IProductContextPayload = {
      bookId: invoiceDetails.bookId,
      branchId: invoiceDetails.branchId,
      placeOfSupply: invoiceDetails.placeOfSupply,
      sourceOfSupply: invoiceDetails.sourceOfSupply,
      resourceId: resourceId,
      resourceType: "CUSTOMER_APPROVED",
      productId: productId,
      documentType: "SALE",
      flowType: "QUOTATION",
    };
    const response = await getProductContextDetailsAPI(productContextPayload);
    const res = response.data;
    if (res.rcode === 200) {
      return setProductContextResponse(res.rdata);
    }
  };

  useEffect(() => {
    if (selectedLineItem && products.length > 0) {
      const product = products.find((p) => p.id === selectedLineItem.productId);
      setSelectedProduct(product || null);
      getProductContextDetails(selectedLineItem.productId);
    }
  }, [selectedLineItem, products]);
  const handleProductSelect = (selectedValue: string) => {
    const product = products.find((p) => p.id === selectedValue) || null;
    setSelectedProduct(product);
    getProductContextDetails(product.id);
  };

  const handleSave = async (newLineItem: ProductLineItem) => {
    let updatedEntries;
    if (selectedLineItem) {
      updatedEntries = transactionFormData.productEntries.map(
        (p: ProductLineItem) =>
          p.productUniqueIdentifier === selectedLineItem.productUniqueIdentifier
            ? newLineItem
            : p
      );
    } else {
      newLineItem.productUniqueIdentifier = crypto.randomUUID();
      updatedEntries = [...transactionFormData.productEntries, newLineItem];
    }

    const productCalculationRequestPayload: IProductCalculationRequest = {
      bookId: invoiceDetails.bookId,
      branchId: invoiceDetails.branchId,
      placeOfSupply: invoiceDetails.placeOfSupply,
      sourceOfSupply: invoiceDetails.sourceOfSupply,
      resourceId: resourceId,
      resourceType: "CUSTOMER_APPROVED",
      documentType: "SALE",
      flowType: "QUOTATION",
      ledgerAccountId: "148f4707-9c9c-4695-9997-70f22ed0b991",
      ledgerAdjustmentDetails: transactionFormData.additionalPlusMinus,
      productLineItems: updatedEntries,
    };
    const response = await getProductTaxationCalculationResultAPI(
      productCalculationRequestPayload
    );
    const res = response.data;

    if (res.rcode === 200) {
      dispatch(setProductEntries(updatedEntries));
      dispatch(
        setCalculation({
          key: "quotationCalculation",
          data: res.rdata,
        })
      );
      onClose();
    }
  };

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent} ref={popupRef}>
        <h2 className={styles.popupTitle}>
          {selectedLineItem ? "Edit Product Details" : title}
          <span className={styles.closeButton}>
            <button>
              <img src={CloseCircle} onClick={onClose} height={24} width={24} />
            </button>
          </span>
        </h2>
        <div className={styles.tableContainer}>
          <div className={styles.tableActions}>
            <div className={styles.savedProductWrapper}>
              <ProductSearchableSelectInput
                options={products.map((product) => ({
                  value: product.id,
                  label: (
                    <div className={styles.productRow}>
                      <div className={styles.productInfo}>
                        {getProductImageSrc(product.id) !== null ? (
                          <img
                            src={getProductImageSrc(product.id)}
                            alt={product.productName}
                            className={styles.productImage}
                          />
                        ) : (
                          <div
                            className={styles.productAvatar}
                            style={{
                              backgroundColor: getNameColor(
                                product?.productName ?? ""
                              ),
                            }}
                          >
                            {getInitials(product?.productName ?? "")}
                          </div>
                        )}
                        <div>
                          <div className={styles.productTitle}>
                            {product.productName} |{" "}
                            <span className={styles.productCode}>
                              {product.productCode}
                            </span>
                          </div>
                          <div className={styles.productCategory}>
                            {categoryMap.get(product?.categoryFlowId) ||
                              "No category"}
                          </div>
                        </div>
                      </div>
                      {product.stockEffect && (
                        <span className={styles.stockLabel}>In Stock</span>
                      )}
                    </div>
                  ),
                  displayText: `${product.productName} | ${product.productCode}`,
                }))}
                placeholder="Browse and select items from the available catalog"
                onChange={handleProductSelect}
                value={selectedProduct?.id || ""}
                displayKey="displayText"
                disabled={selectedLineItem !== null}
              />
            </div>
            {selectedProduct && <span className={styles.divider}></span>}
            <div className={styles.savedProductProfileDetail}>
              {selectedProduct && (
                <div className={styles.productHeader}>
                  {getProductImageSrc(selectedProduct.id) !== null ? (
                    <img
                      src={getProductImageSrc(selectedProduct.id)}
                      alt={selectedProduct.productName}
                      className={styles.productImage}
                    />
                  ) : (
                    <div
                      className={styles.productAvatar}
                      style={{
                        backgroundColor: getNameColor(
                          selectedProduct?.productName ?? ""
                        ),
                      }}
                    >
                      {getInitials(selectedProduct?.productName ?? "")}
                    </div>
                  )}
                  <div>
                    <div className={styles.categoryLabel}>
                      Category Hierarchy
                    </div>
                    <div className={styles.categoryValue}>
                      {categoryMap.get(selectedProduct?.categoryFlowId) ||
                        "No category"}
                    </div>
                  </div>
                  {selectedProduct.stockEffect && (
                    <span className={styles.stockLabel}>In Stock</span>
                  )}
                </div>
              )}
            </div>
          </div>
          <AddProductDetailsTable
            onSave={handleSave}
            apiResponse={productContextResponse}
            selectedProduct={selectedProduct}
            selectedLineItem={selectedLineItem}
          />
        </div>
      </div>
    </div>
  );
};
export default AddProductDetailsPopup;
