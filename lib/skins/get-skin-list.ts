import type { ImageSourcePropType } from "react-native";
import { lucySkinList } from "./lucy-skin-list";
import { mirageSkinList } from "./mirage-skin-list";

export interface Skin {
  title: string;
  prompt: string;
  sound?: string;
  enrich?: boolean;
  thumbnail: ImageSourcePropType;
}

export const getSkinList = (modelName: string): Skin[] => {
  if (modelName === "mirage_v2") {
    return mirageSkinList;
  }
  return lucySkinList;
};
