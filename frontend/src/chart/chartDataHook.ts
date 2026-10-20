import { useState } from "react";
import { EChartData } from "./chartOptionsFactory";

// Deep update helper
// function updateNested<T>(obj: T, path: (string | number)[], value: any): T {
//   if (path.length === 0) return obj;
//   const [first, ...rest] = path;

//   if (rest.length > 0) {
//     return {
//       ...obj,
//       [first]: updateNested((obj as any)?.[first] ?? {}, rest, value)
//     };
//   }
//   return {
//     ...obj,
//     [first]: value
//   };
// }

function updateNested<T>(obj: T, path: (string | number)[], value: any): T {
  if (path.length === 0) return obj;
  const [first, ...rest] = path;

  if (Array.isArray(obj) && typeof first === 'number') {
    // If obj is array and first is index
    const arr = [...(obj as any)];
    if (rest.length === 0) {
      arr[first] = value;
    } else {
      arr[first] = updateNested(arr[first], rest, value);
    }
    return arr as any;
  } else {
    // If obj is object
    return {
      ...obj,
      [first]: rest.length > 0
        ? updateNested((obj as any)[first], rest, value)
        : value
    };
  }
}

// Add item helper
function addNestedItem<T>(obj: T, path: (string | number)[], newItem: any): T {
  if (path.length === 0) return obj;
  const [first, ...rest] = path;

  if (rest.length > 0) {
    return {
      ...obj,
      [first]: addNestedItem((obj as any)?.[first] ?? [], rest, newItem)
    };
  }

  const arr = Array.isArray((obj as any)[first]) ? (obj as any)[first] : [];
  return {
    ...obj,
    [first]: [...arr, newItem]
  };
}

// Remove item helper
function removeNestedItem<T>(obj: T, path: (string | number)[], index: number): T {
  if (path.length === 0) return obj;
  const [first, ...rest] = path;

  if (rest.length > 0) {
    return {
      ...obj,
      [first]: removeNestedItem((obj as any)?.[first] ?? [], rest, index)
    };
  }

  const arr = Array.isArray((obj as any)[first]) ? (obj as any)[first] : [];
  return {
    ...obj,
    [first]: arr.filter((_: any, i: number) => i !== index)
  };
}

export function useChartData(initialData: EChartData) {
  const [eChartData, setEChartData] = useState<EChartData>(initialData);

  function updateChartData(path: (string | number)[], value: any) {
    setEChartData(prev => updateNested(prev, path, value));
  }

  function addChartItem(path: (string | number)[], newItem: any) {
    setEChartData(prev => addNestedItem(prev, path, newItem));
  }

  function removeChartItem(path: (string | number)[], index: number) {
    setEChartData(prev => removeNestedItem(prev, path, index));
  }

  return { eChartData, setEChartData, updateChartData, addChartItem, removeChartItem };
}