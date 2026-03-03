import React, { createContext, useContext, useState, ReactNode } from "react";

interface FormAccessContextType {
  isFromDynamicForm: boolean;
  setIsFromDynamicForm: (value: boolean) => void;
}

const FormAccessContext = createContext<FormAccessContextType | undefined>(undefined);

export const FormAccessProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isFromDynamicForm, setIsFromDynamicForm] = useState<boolean>(false);

  return (
    <FormAccessContext.Provider value={{ isFromDynamicForm, setIsFromDynamicForm }}>
      {children}
    </FormAccessContext.Provider>
  );
};

export const useFormAccess = () => {
  const context = useContext(FormAccessContext);
  if (!context) {
    throw new Error("useFormAccess must be used within a FormAccessProvider");
  }
  return context;
};