import { Dimensions } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export const CIRCLE_SIZE = 60;
export const ITEM_WIDTH = SCREEN_WIDTH / 6;
export const CONTENT_PADDING = SCREEN_WIDTH / 2 - ITEM_WIDTH / 2;
