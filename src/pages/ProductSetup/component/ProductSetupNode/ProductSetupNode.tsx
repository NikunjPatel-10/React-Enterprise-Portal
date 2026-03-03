
import { Handle, Position } from '@xyflow/react';
import styles from './ProductSetupNode.module.css';
import { Hamburger, ImageIcon } from '../../../../shared/utilities/assets/shared.assets';

interface ProductNodeProps {
  data: {
    type: 'category' | 'subcategory' | 'product';
    children?: string[];
    childCount?: number;
    categoryName?: string;
    subCategoryName?: string;
    productName?: string;
    categoryId?: string;
    stockEffect?: boolean;
    productId?: string;
    prodcutImage?: string;
    onViewDetails?: (data: any) => void;
  };
  isConnectable: boolean;
}

const ProductSetupNode = ({ data, isConnectable }: ProductNodeProps) => {
  const handleViewDetails = () => {
    if (data.onViewDetails) {
      data.onViewDetails(data);
    }
  };

  const getNodeTitle = () => {
    switch (data.type) {
      case 'category':
        return data.categoryName || 'Category';
      case 'subcategory':
        return data.subCategoryName || 'Sub-Category';
      case 'product':
        return data.productName || 'Product';
      default:
        return 'Unknown';
    }
  };

  const getChildLabel = () => {
    switch (data.type) {
      case 'category':
        return 'Sub-Categories';
      case 'subcategory':
        return 'Products';
      default:
        return 'Children';
    }
  };

  return (
    <div className={styles.productSetupNode}>
      <Handle
        type="target"
        position={Position.Top}
        id="target"
        isConnectable={isConnectable}
        style={{ backgroundColor: '#7859ED' }}
      />
      <div className={styles.nodeDetailButton}>
        <button onClick={handleViewDetails}>
          <img src={Hamburger} alt="Details" />
        </button>
      </div>

      {data.type === 'product' ? (
        <div className={styles.productCard}>

        <div className={styles.productDetailsCenter}>
          <div className={styles.imageBox}>
            <span className={styles.imagePlaceholder}>{data.prodcutImage ? data.prodcutImage : <img src={ImageIcon}/>}</span>
          </div>
          <div className={styles.productInfo}>
          <h3 className={styles.productTitle}>{data.productName}</h3>
          <div className={styles.stockBadge}>
            {data.stockEffect ? 'In- Stock' : 'Out of Stock'}
          </div>
          </div>
          </div>
          <hr className={styles.divider} />
          <div className={styles.productFooter}>
            <span className={styles.productCodeLabel}>Product Code</span>
            <span className={styles.productCodeValue}>{data.productId || '000'}</span>
          </div>
        </div>
      ) : (
        <div className={styles.nodeMain}>
          <h2 className={styles.nodeTitle}>{getNodeTitle()}</h2>
          <div className={styles.nodeSubtitle}>
            {data.childCount || 0} {getChildLabel()}
            {data.childCount !== 1 ? 's' : ''}
          </div>
        </div>
      )}

      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        isConnectable={isConnectable}
        style={{ background: '#7859ED' }}
      />
    </div>
  );
};

export default ProductSetupNode;
