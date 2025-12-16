import { StyleSheet } from "react-native-unistyles";
import { Satoshi } from "./lib/theme/Font";

const decartTheme = {
  colors: {
    primary: "#FD206B",
    secondary: "#fff",
    text: "#fff",
  },
  background: {
    primary: "#151515",
  },
  font: {
    bold: Satoshi.bold,
    boldItalic: Satoshi.boldItalic,
    regular: Satoshi.regular,
    medium: Satoshi.medium,
  },
  utils: {
    hexToRgba: (color: string, alpha: number) => {
      const hex = color.replace("#", "");
      const isShort = hex.length === 3;
      const r = parseInt(isShort ? hex[0] + hex[0] : hex.substring(0, 2), 16);
      const g = parseInt(isShort ? hex[1] + hex[1] : hex.substring(2, 4), 16);
      const b = parseInt(isShort ? hex[2] + hex[2] : hex.substring(4, 6), 16);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    },
  },
};

const appThemes = {
  decart: decartTheme,
};

type AppThemes = {
  decart: typeof decartTheme;
};

declare module "react-native-unistyles" {
  export interface UnistylesThemes extends AppThemes {}
}

StyleSheet.configure({
  themes: appThemes,
});
