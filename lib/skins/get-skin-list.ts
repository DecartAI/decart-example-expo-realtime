import type { ImageSourcePropType } from "react-native";
import { lucyRestyleSkinList } from "./lucy-restyle-skin-list";
import { lucySkinList } from "./lucy-skin-list";

export interface Skin {
  title: string;
  prompt: string;
  sound?: string;
  enrich?: boolean;
  thumbnail: ImageSourcePropType;
}

export const getSkinList = (modelName: string): Skin[] => {
  if (modelName === "lucy-restyle-2") {
    return lucyRestyleSkinList;
  }
  return lucySkinList;
};
