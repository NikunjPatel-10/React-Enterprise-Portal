// src/context/ProductLineItemsContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface ProductLineItem {
  productUniqueIdentifier: string; 
  productId: string;
  mrp: number;
  ratePerItem: number; 
  quantity: number;
  unitId: string;
  taxInclusive: boolean;
  taxExclusiveRatePerItem?: number; 
  gstGroupId: number; 
  discountAmount?: number; 
  discountPercentage?: number;
  barcode?: string;
  wareHouse: string; 
  ledgerAccountId?: string; 
  formulaVariables?: Record<string, any>; 
}

interface ProductLineItemsContextType {
  items: ProductLineItem[];
  addItem: (item: ProductLineItem) => void;
  updateItem: (uniqueId: string, updates: Partial<ProductLineItem>) => void;
  removeItem: (uniqueId: string) => void;
  clearAll: () => void;
  totalItems: number;
  totalAmount: number;
}

const ProductLineItemsContext = createContext<ProductLineItemsContextType | undefined>(undefined);

const STORAGE_KEY = 'productLineItems_cart';

export const ProductLineItemsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ProductLineItem[]>([]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved cart", e);
      }
    }
  }, []);

  // Save to localStorage whenever items change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const addItem = (itemData: any) => {
    const newItem: ProductLineItem = {
      productUniqueIdentifier: itemData.productUniqueIdentifier,
      productId: itemData.productId,
      mrp: Number(itemData.mrp) || 0,
      ratePerItem: Number(itemData.ratePerItem) || 0,
      quantity: Number(itemData.quantity) || 1,
      unitId: itemData.unitId || "",
      taxInclusive: itemData.taxInclusive ?? true,
      gstGroupId: itemData.gstGroupId || "",
      discountAmount: Number(itemData.discountAmount) || 0,
      discountPercentage: Number(itemData.discountPercentage) || 0,
      barcode: itemData.barcode || "",
      wareHouse: itemData.warehouseId || "",
      ledgerAccountId: itemData.ledgerAccountId || "",
      formulaVariables: itemData.formulaVariables || [],
    };

    setItems(prev => [...prev, newItem]);
  };

  const updateItem = (uniqueId: string, updates: Partial<ProductLineItem>) => {
    setItems(prev =>
      prev.map(item =>
        item.productUniqueIdentifier === uniqueId
          ? { ...item, ...updates }
          : item
      )
    );
  };

  const removeItem = (uniqueId: string) => {
    setItems(prev => prev.filter(item => item.productUniqueIdentifier !== uniqueId));
  };

  const clearAll = () => {
    setItems([]);
    localStorage.removeItem(STORAGE_KEY);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + (item.ratePerItem * item.quantity), 0);

  return (
    <ProductLineItemsContext.Provider
      value={{
        items,
        addItem,
        updateItem,
        removeItem,
        clearAll,
        totalItems,
        totalAmount,
      }}
    >
      {children}
    </ProductLineItemsContext.Provider>
  );
};

// Custom hook
export const useProductLineItems = () => {
  const context = useContext(ProductLineItemsContext);
  if (!context) {
    throw new Error('useProductLineItems must be used within ProductLineItemsProvider');
  }
  return context;
};