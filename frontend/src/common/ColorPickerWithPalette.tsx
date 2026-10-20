import React, { useState } from "react";
import { SketchPicker, ColorResult } from "react-color";

// Predefined palettes
const PALETTES: Record<string, string[]> = {
  "Material Colors": ["#F44336", "#E91E63", "#9C27B0", "#2196F3", "#4CAF50", "#FF9800"],
  "Pastels": ["#FADADD", "#FFDAB9", "#FFFACD", "#E0FFF0", "#D8BFD8", "#E6E6FA"],
  "Corporate": ["#003366", "#005B96", "#6497B1", "#B3CDE0", "#F0F0F0", "#333333"],
};

export default function ColorPickerWithPaletteDropdown() {
  const [color, setColor] = useState("#3498db");
  const [selectedPalette, setSelectedPalette] = useState<string>("Material Colors");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleChange = (newColor: ColorResult) => {
    setColor(newColor.hex);
  };

  const selectPalette = (name: string) => {
    setSelectedPalette(name);
    setDropdownOpen(false);
  };

  return (
    <div style={{ fontFamily: "sans-serif", padding: "1rem", maxWidth: "250px" }}>
      <h3>Pick a Color</h3>

      {/* Custom dropdown */}
      <div style={{ position: "relative", marginBottom: "1rem" }}>
        <div
          onClick={() => setDropdownOpen(!dropdownOpen)}
          style={{
            border: "1px solid #ccc",
            padding: "0.5rem",
            cursor: "pointer",
            background: "#fff",
            userSelect: "none",
          }}
        >
          <strong>{selectedPalette}</strong>
          <div style={{ display: "flex", marginTop: "0.25rem" }}>
            {PALETTES[selectedPalette].map((c) => (
              <div
                key={c}
                style={{
                  width: "16px",
                  height: "16px",
                  backgroundColor: c,
                  border: "1px solid #ccc",
                  marginRight: "2px",
                }}
              />
            ))}
          </div>
        </div>

        {dropdownOpen && (
          <div
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              border: "1px solid #ccc",
              background: "#fff",
              width: "100%",
              zIndex: 10,
            }}
          >
            {Object.keys(PALETTES).map((name) => (
              <div
                key={name}
                onClick={() => selectPalette(name)}
                style={{
                  padding: "0.5rem",
                  cursor: "pointer",
                  borderBottom: "1px solid #eee",
                  background: name === selectedPalette ? "#f0f0f0" : "transparent",
                }}
              >
                <div>{name}</div>
                <div style={{ display: "flex", marginTop: "0.25rem" }}>
                  {PALETTES[name].map((c) => (
                    <div
                      key={c}
                      style={{
                        width: "16px",
                        height: "16px",
                        backgroundColor: c,
                        border: "1px solid #ccc",
                        marginRight: "2px",
                      }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* SketchPicker with palette swatches */}
      <SketchPicker
        color={color}
        onChange={handleChange}
        presetColors={PALETTES[selectedPalette]}
      />
    </div>
  );
}