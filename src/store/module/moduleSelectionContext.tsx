// src/store/module/moduleSelectionContext.tsx
import React, { createContext, useReducer } from 'react';

export interface SubModule {
  id: string;
  name: string;
  price: number;
  description?: string;
  selected: boolean;
}

export interface ModuleData {
  id: string;
  name: string;
  price: number;
  description?: string;
  subModules: SubModule[];
}

interface ModuleState {
  selectedModules: ModuleData[];
  totalPrice: number;
}

type ModuleAction =
  | { type: 'UPDATE_MODULE'; payload: ModuleData }
  | { type: 'RESET_MODULES'; payload: ModuleData[] };

interface ModuleContextType {
  state: ModuleState;
  dispatch: React.Dispatch<ModuleAction>;
  totalPrice: number;
}

const ModuleContext = createContext<ModuleContextType | undefined>(undefined);

const moduleReducer = (state: ModuleState, action: ModuleAction): ModuleState => {
  switch (action.type) {
    case 'UPDATE_MODULE': {
      const updatedModule = action.payload;
      
      // Check if module already exists
      const moduleIndex = state.selectedModules.findIndex(m => m.id === updatedModule.id);
      
      let newSelectedModules;
      if (moduleIndex === -1) {
        // Add new module
        newSelectedModules = [...state.selectedModules, updatedModule];
      } else {
        // Update existing module
        newSelectedModules = [
          ...state.selectedModules.slice(0, moduleIndex),
          updatedModule,
          ...state.selectedModules.slice(moduleIndex + 1)
        ];
      }
      
      // Filter out modules with no selected submodules
      const filteredModules = newSelectedModules.filter(module => 
        module.subModules.some(sub => sub.selected)
      );
      
      // Calculate total price
      const newTotalPrice = filteredModules.reduce((total, module) => {
        const moduleSubTotal = module.subModules
          .filter(sub => sub.selected)
          .reduce((sum, sub) => sum + sub.price, 0);
        return total + moduleSubTotal;
      }, 0);
      
      return {
        selectedModules: filteredModules,
        totalPrice: newTotalPrice
      };
    }
    
    case 'RESET_MODULES': {
      const initialModules = action.payload;
      const initialSelected = initialModules.filter(module => 
        module.subModules.some(sub => sub.selected)
      );
      
      const initialTotal = initialSelected.reduce((total, module) => {
        const moduleSubTotal = module.subModules
          .filter(sub => sub.selected)
          .reduce((sum, sub) => sum + sub.price, 0);
        return total + moduleSubTotal;
      }, 0);
      
      return {
        selectedModules: initialSelected,
        totalPrice: initialTotal
      };
    }
    
    default:
      return state;
  }
};

export const ModuleProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [state, dispatch] = useReducer(moduleReducer, {
    selectedModules: [],
    totalPrice: 0
  });

  return (
    <ModuleContext.Provider value={{ state, dispatch, totalPrice: state.totalPrice }}>
      {children}
    </ModuleContext.Provider>
  );
};