import { useState, useRef } from 'react';
import styles from './CreateProductPopup.module.css';
import Button from '../../../../shared/components/Buttons/Button';
import { ArrowLeft, CloseCircle } from '../../../../shared/utilities/assets/shared.assets';
import Input from '../../../../shared/components/Inputs/Input/Input';
import SelectInput from '../../../../shared/components/Inputs/SelectInput/SelectInput';
import ToggleSwitch from '../../../../shared/components/ToggleSwitch/ToggleSwitch';
import SearchableMultiSelectInput from '../../../../shared/components/Inputs/SearchableMultiSelectInput/SearchableMultiSelectInput';
import { Plus} from '../../../../shared/utilities/assets/shared.assets'; // Assuming both Plus and Cross icons are available
const CreateProductPopup = ({ isOpen, onClose }) => {
  const [formData, setFormData] = useState({
    productName: '',
    productCode: '',
    gstNumber: '',
    categoryHierarchy: 'Home & Kitchen > Kitchenware > Bottles',
    stockEffect: false,
    productCategory: [],
  });
  const popupRef = useRef<HTMLDivElement>(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCategoryChange = (selectedOptions) => {
    console.log('Category changed to:', selectedOptions); // Debug log
    setFormData((prev) => ({ ...prev, productCategory: selectedOptions }));
  };

  const handleChipSelect = (category) => {
    const isSelected = formData.productCategory.includes(category);
    const updatedCategories = isSelected
      ? formData.productCategory.filter((cat) => cat !== category)
      : [...formData.productCategory, category];
    console.log('Chip toggle, updated categories:', updatedCategories); // Debug log
    setFormData((prev) => ({ ...prev, productCategory: updatedCategories }));
    handleCategoryChange(updatedCategories); // Force update the component
  };

  const handleSubmit = () => {
    console.log('Product created:', formData);
    onClose();
  };

  if (!isOpen) return null;

  const suggestedCategories = [
    'Finished Goods',
    'Semi Finished Goods',
    'Raw Materials',
    'Consumables',
    'Trading Goods',
    'Capital Goods/Fixed Assets',
  ];

  return (
    <div className={styles.popupOverlay}>
      <div className={styles.popupContent} ref={popupRef}>
        <div className={styles.verticalHeader}>
          <button className={styles.backButton} onClick={onClose}>
            <img src={ArrowLeft} alt="Back" />
          </button>
          <h2 className={styles.popupTitle}>Add New Product</h2>
        </div>
        <div className={styles.formContainer}>
          <Input
            label="Product Name *"
            type="text"
            name="productName"
            value={formData.productName}
            onChange={handleChange}
            placeholder="Stainless Steel Water Bottle"
            required
          />
          <Input
            label="Product Code *"
            type="text"
            name="productCode"
            value={formData.productCode}
            onChange={handleChange}
            placeholder="WB001-SS1L"
            required
          />
          <Input
            label="GST *"
            type="text"
            name="gstNumber"
            value={formData.gstNumber}
            onChange={handleChange}
            placeholder="GST-1234-5678-90"
            required
          />
          <SelectInput
            label="Category Hierarchy"
            options={[
              { label: 'Home & Kitchen > Kitchenware > Bottles', value: 'Home & Kitchen > Kitchenware > Bottles' },
            ]}
            // name="categoryHierarchy"
            value={formData.categoryHierarchy}
            onChange={handleChange}
            placeholder="Home & Kitchen > Kitchenware > Bottles"
            multiSelect={false}
            required
          />
          <div style={{ gridColumn: "span 2", maxWidth: "50%" }}>
            <ToggleSwitch
              value={formData.stockEffect}
              trueLabel="Yes"
              falseLabel="No"
              onChange={() =>
                handleChange({
                  target: {
                    name: "stockEffect",
                    value: !formData.stockEffect,
                  },
                })
              }
              label="Stock Effect"
            />
          </div>
          <div style={{ gridColumn: "span 2" }}>
            <SearchableMultiSelectInput
              label="Product Category"
              options={[
                { label: 'Finished Goods', value: 'Finished Goods' },
                { label: 'Semi Finished Goods', value: 'Semi Finished Goods' },
                { label: 'Raw Materials', value: 'Raw Materials' },
                { label: 'Consumables', value: 'Consumables' },
                { label: 'Trading Goods', value: 'Trading Goods' },
                { label: 'Capital Goods/Fixed Assets', value: 'Capital Goods/Fixed Assets' },
              ]}
              value={formData.productCategory}
              onChange={handleCategoryChange}
              placeholder="Search and add stock category"
              required
            />
            <div className={styles.chipContainer}>
              {suggestedCategories.map((category) => (
                <div
                  key={category}
                  className={`${styles.chip} ${formData.productCategory.includes(category) ? styles.chipSelected : ''}`}
                  onClick={() => handleChipSelect(category)}
                >
                  {category}
                  <img
                    src={formData.productCategory.includes(category) ? CloseCircle : Plus}
                    alt={formData.productCategory.includes(category) ? 'Remove' : 'Add'}
                    className={styles.chipIcon}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={styles.popupActions}>
          <Button
            variant="primary"
            onClick={handleSubmit}
            disabled={!formData.productName || !formData.productCode || !formData.gstNumber}
          >
            Add & Select This Product
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CreateProductPopup;