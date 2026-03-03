import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type DynamicObject = { [key: string]: any };
export type CalculationState = Record<string, DynamicObject>;

const initialState: CalculationState = {};

export const taxationCalculationSlice = createSlice({
  name: "taxationCalculation",
  initialState,
  reducers: {
    // Create or replace the entire object for a key
    setCalculation: (
      state,
      action: PayloadAction<{ key: string; data: DynamicObject }>
    ) => {
      state[action.payload.key] = action.payload.data;
    },

    // Update a single field at the top level of the object
    updateCalculationField: (
      state,
      action: PayloadAction<{ key: string; field: string; value: any }>
    ) => {
      const { key, field, value } = action.payload;
      if (!state[key]) state[key] = {};
      state[key][field] = value;
    },

    // Deep update using a dynamic path array
    updateCalculationNested: (
      state,
      action: PayloadAction<{ key: string; path: string[]; value: any }>
    ) => {
      const { key, path, value } = action.payload;

      if (!state[key]) state[key] = {};

      let obj = state[key];

      for (let i = 0; i < path.length - 1; i++) {
        const p = path[i];
        if (!obj[p]) obj[p] = {}; // auto-create missing paths
        obj = obj[p];
      }

      obj[path[path.length - 1]] = value;
    },

    // Push to an array inside any nested path
    pushToArray: (
      state,
      action: PayloadAction<{ key: string; path: string[]; item: any }>
    ) => {
      const { key, path, item } = action.payload;

      if (!state[key]) state[key] = {};

      let obj = state[key];

      for (let i = 0; i < path.length; i++) {
        if (!obj[path[i]]) obj[path[i]] = [];
        obj = obj[path[i]];
      }

      if (Array.isArray(obj)) {
        obj.push(item);
      }
    },

    // Remove item from array by index
    removeFromArray: (
      state,
      action: PayloadAction<{ key: string; path: string[]; index: number }>
    ) => {
      const { key, path, index } = action.payload;

      const arr = path.reduce((acc: any, p: string) => acc?.[p], state[key]);

      if (Array.isArray(arr)) {
        arr.splice(index, 1);
      }
    },

    // Delete a single key inside the object
    deleteField: (
      state,
      action: PayloadAction<{ key: string; field: string }>
    ) => {
      delete state[action.payload.key]?.[action.payload.field];
    },

    // Delete an entire calculation object by key
    resetCalculation: (state, action: PayloadAction<string>) => {
      delete state[action.payload];
    },

    // Reset everything
    resetAllCalculations: () => initialState,
  },
});

export const {
  setCalculation,
  updateCalculationField,
  updateCalculationNested,
  pushToArray,
  removeFromArray,
  deleteField,
  resetCalculation,
  resetAllCalculations,
} = taxationCalculationSlice.actions;

export default taxationCalculationSlice;
