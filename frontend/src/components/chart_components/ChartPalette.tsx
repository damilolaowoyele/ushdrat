import { Select } from "antd";
import type { SelectProps } from "antd";
import "antd/dist/reset.css";
import { colorPalettes } from "../../chart/chartColors";

interface PaletteDropdownProps {
    selected?: string;
    onChange: (value: string) => void;
    // add style as optional
    style?: React.CSSProperties;
}

export default function ChartPalette({ selected, onChange, style }: PaletteDropdownProps) {
  const options: SelectProps["options"] = colorPalettes.map((palette) => ({
    value: palette.name,
    label: (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
        <span style={{ marginRight: 8, whiteSpace: "nowrap" }}>{palette.name}</span>
        <div style={{ display: "flex" }}>
            {palette.colors.map((color, idx) => (
            <div
                key={idx}
                style={{
                background: color,
                width: 15,
                height: 25,
                marginTop: 0,
                marginRight: 2,
                }}
            />
            ))}
        </div>
        </div>
       
      </div>
    ),
  }));

  return (
    <Select
      value={selected}
      onChange={(value) => onChange(value)}
      options={options}
      style={style}
      showSearch
    />
  );
}