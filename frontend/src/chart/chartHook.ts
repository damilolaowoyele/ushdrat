import { useState } from "react";
import { Chart } from "../types/visualize"; // Adjust the import path to your Chart type

// Deep update helper
function updateNested<T>(obj: T, path: (string | number)[], value: any): T {
  if (path.length === 0) return obj;
  const [first, ...rest] = path;

  if (Array.isArray(obj) && typeof first === 'number') {
    const arr = [...(obj as any)];
    if (rest.length === 0) {
      arr[first] = value;
    } else {
      arr[first] = updateNested(arr[first], rest, value);
    }
    return arr as any;
  } else {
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

export function useChart(initialChart: Chart) {
  const [chart, setChart] = useState<Chart>(initialChart);

  function updateChart(path: (string | number)[], value: any) {
    setChart(prev => updateNested(prev, path, value));
  }

  function addChart(path: (string | number)[], newItem: any) {
    setChart(prev => addNestedItem(prev, path, newItem));
  }

  function removeChart(path: (string | number)[], index: number) {
    setChart(prev => removeNestedItem(prev, path, index));
  }

  return { chart, setChart, updateChart, addChart, removeChart };
}