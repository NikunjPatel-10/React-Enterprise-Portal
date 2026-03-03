import React, { useState } from "react";
import styles from "./ProductDetailTable.module.css";
import ProductDetailRow from "./ProductDetailRow/ProductDetailRow";

interface ProductTradingConfiguration {
  gstPercentage: number;
  gstAmount: number;
  amount: number;
  quantity: number;
  netRate: number;
}

interface InvoiceProduct {
  productName: string;
  productId: string;
  quantity: number;
  categoryHierarchy: string;
  amount: number;
  tradingConfiguration: ProductTradingConfiguration;
}

const ProductDetailTable: React.FC<{ products: InvoiceProduct[] }> = ({
  products,
}) => {
  const [expandedProduct, setExpandedProduct] = useState<number | null>(null);

  const tableHeaders = [
    "",
    "Product Name",
    "Product ID",
    "Quantity",
    "Category",
    "Amount",
  ];

  if (!products || products.length === 0) {
    return <div className={styles.tableSection}>No products available</div>;
  }

  return (
    <div className={styles.tableSection}>
      <table className={styles.dataTable}>
        <thead>
          <tr>
            {tableHeaders.map((header, index) => (
              <th key={index}>{header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {products.map((product, productIndex) => (
            <>
              <ProductDetailRow
                key={productIndex}
                product={product}
                productIndex={productIndex}
                onRowClick={() =>
                  setExpandedProduct(
                    expandedProduct === productIndex ? null : productIndex
                  )
                }
                isExpanded={expandedProduct === productIndex}
              />
              {expandedProduct === productIndex && (
                <tr>
                  <td colSpan={8} className={styles.productDetailsWrapper}>
                    <div className={styles.details}>
                      <h3>Trading Configuration</h3>
                      <div className={styles.gstDetails}>
                        <p>
                          GST (%):{" "}
                          <span>
                            {product.tradingConfiguration.gstPercentage}%
                          </span>
                        </p>
                        |
                        <p>
                          GST Amount:{" "}
                          <span>₹{product.tradingConfiguration.gstAmount}</span>
                        </p>
                      </div>
                      <div className={styles.calculations}>
  <div className={styles.calculationItem}>
    Amount = Quantity × Net Rate
  </div>
  <div className={styles.calculationValue}>
    ₹{product.tradingConfiguration.amount} = {product.tradingConfiguration.quantity} × {product.tradingConfiguration.netRate}
  </div>
</div>

                    </div>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductDetailTable;
