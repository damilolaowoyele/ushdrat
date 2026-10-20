export interface ColorPalette {
  name: string;
  colors: string[];
}


export const colorPalettes: ColorPalette[] = [

  { name: "Blue to Yellow", colors: ["#115f9a", "#1984c5", "#22a7f0", "#48b5c4", "#76c68f", "#a6d75b", "#c9e52f", "#d0ee11", "#d0f400"] },
  {name: "Grey to Red", colors: ["#d7e1ee", "#cbd6e4", "#bfcbdb", "#b3bfd1", "#a4a2a8", "#df8879", "#c86558", "#b04238", "#991f17"]},
  {name: "Black to Pink", colors: ["#2e2b28", "#3b3734", "#474440", "#54504c", "#6b506b", "#ab3da9", "#de25da", "#eb44e8", "#ff80ff"]},
  {name: "Blues", colors: ["#0000b3", "#0010d9", "#0020ff", "#0040ff", "#0060ff", "#0080ff", "#009fff", "#00bfff", "#00ffff"]},

];


export const defaultPalette= "Blue to Yellow";
