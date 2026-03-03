// ModuleSelectionContext.tsx
import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';

interface ModuleSelectionContextType {
    selectedModulesMap: Map<string, Set<string>>;
    updateModuleSelection: (moduleId: string, subModuleIds: Set<string>) => void;
    getFormattedSelections: () => { modules: { moduleId: string; subModuleId: string }[] };
    clearSelections: () => void; // ✅ NEW
}

const ModuleSelectionContext = createContext<ModuleSelectionContextType | undefined>(undefined);

export const ModuleSelectionProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [selectedModulesMap, setSelectedModulesMap] = useState<Map<string, Set<string>>>(new Map());

    const updateModuleSelection = useCallback((moduleId: string, subModuleIds: Set<string>) => {
        setSelectedModulesMap(prevMap => {
            const newMap = new Map(prevMap);
            if (subModuleIds.size === 0) {
                newMap.delete(moduleId);
            } else {
                newMap.set(moduleId, subModuleIds);
            }
            return newMap;
        });
    }, []);


    const getFormattedSelections = useCallback(() => {
        return {
            modules: Array.from(selectedModulesMap.entries()).flatMap(([moduleId, subModuleIds]) =>
                Array.from(subModuleIds).map(subModuleId => ({
                    moduleId,
                    subModuleId
                }))
            )
        };
    }, [selectedModulesMap]);

    // ✅ New clear function
    const clearSelections = useCallback(() => {
        setSelectedModulesMap(new Map());
    }, []);

    const contextValue = React.useMemo(() => ({
        selectedModulesMap,
        updateModuleSelection,
        getFormattedSelections,
        clearSelections, // ✅ Expose clear
    }), [selectedModulesMap, updateModuleSelection, getFormattedSelections, clearSelections]);

    return (
        <ModuleSelectionContext.Provider value={contextValue}>
            {children}
        </ModuleSelectionContext.Provider>
    );
};

export const useModuleSelection = () => {
    const context = useContext(ModuleSelectionContext);
    if (context === undefined) {
        throw new Error('useModuleSelection must be used within a ModuleSelectionProvider');
    }
    return context;
};
