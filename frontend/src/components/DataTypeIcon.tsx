import { ReactNode } from "react";
import {
  NumberOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDatabase, faFont } from "@fortawesome/free-solid-svg-icons";

// Define the possible data types as a union type (optional, for better type safety)
export type DataType =
  | "int"
  | "integer"
  | "float"
  | "double"
  | "decimal"
  | "number"
  | "date"
  | "datetime"
  | "timestamp"
  | "string"
  | "varchar"
  | "text"
  | "char"
  | "int64"
  | string; // fallback for unknown types

// Map data_type to icon
export const getColumnIcon = (data_type: DataType): ReactNode => {
  switch (data_type?.toLowerCase()) {
    case "int":
    case "integer":
    case "float":
    case "double":
    case "decimal":
    case "int64":
    case "number":
      return <NumberOutlined />;
    case "date":
    case "datetime":
    case "timestamp":
      return <CalendarOutlined />;
    case "string":
    case "varchar":
    case "text":
    case "char":
      // return <FontSizeOutlined />;
      return <FontAwesomeIcon icon={faFont} />;
    default:
      return <FontAwesomeIcon icon={faDatabase} />;
  }
};