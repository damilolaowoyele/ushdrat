import React from 'react';

export type BreadcrumbItem = { key: string; title: React.ReactNode };

export const BreadcrumbContext = React.createContext<{
  setBreadcrumb: (items: BreadcrumbItem[] | null) => void;
  setControl?: (control: React.ReactNode | null) => void;
}>({
  setBreadcrumb: () => {},
  // setControl: () => {},
});




// import React from "react";

// export type BreadcrumbItem = { key: string; title: React.ReactNode };

// export const BreadcrumbContext = React.createContext<{
//   setBreadcrumb: (items: BreadcrumbItem[]) => void;
// }>({
//   setBreadcrumb: () => {},
// });