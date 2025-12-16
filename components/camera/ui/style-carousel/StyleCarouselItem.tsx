import { Pressable, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { Image } from "expo-image";
import type { Skin } from "@/lib/skins/get-skin-list";
import { CIRCLE_SIZE, ITEM_WIDTH } from "./style-carousel.constants";

interface StyleCarouselItemProps {
  skin: Skin;
  onPress?: () => void;
}

export function StyleCarouselItem({ skin, onPress }: StyleCarouselItemProps) {
  return (
    <View style={styles.itemContainer}>
      <Pressable onPress={onPress} style={styles.circle}>
        <Image source={skin.thumbnail} style={styles.image} contentFit="cover" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  itemContainer: {
    width: ITEM_WIDTH,
    alignItems: "center",
    justifyContent: "center",
  },
  circle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE / 2,
    backgroundColor: theme.utils.hexToRgba("#FFFFFF", 0.9),
    borderWidth: 2,
    borderColor: "transparent",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  image: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
  },
}));
