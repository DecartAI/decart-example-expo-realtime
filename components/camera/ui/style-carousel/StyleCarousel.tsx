import { useEffect, useRef } from "react";
import type { NativeScrollEvent, NativeSyntheticEvent } from "react-native";
import { Dimensions, View } from "react-native";
import Animated, { useAnimatedScrollHandler, useSharedValue } from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import * as Haptics from "expo-haptics";
import { scheduleOnRN } from "react-native-worklets";
import { getSkinList } from "@/lib/skins/get-skin-list";
import { StyleCarouselItem } from "./StyleCarouselItem";
import { CIRCLE_SIZE, CONTENT_PADDING, ITEM_WIDTH } from "./style-carousel.constants";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface StyleCarouselProps {
  currentSkinIndex: number;
  onSkinChange: (index: number) => void;
  skinList: ReturnType<typeof getSkinList>;
}

export function StyleCarousel({ currentSkinIndex, onSkinChange, skinList }: StyleCarouselProps) {
  const scrollViewRef = useRef<Animated.ScrollView>(null);
  const scrollX = useSharedValue(0);
  const previousIndex = useSharedValue(currentSkinIndex);
  const hasInitialized = useRef(false);
  const isScrollingProgrammatically = useRef(false);
  const lastCarouselIndex = useRef(currentSkinIndex);
  const previousPropIndex = useRef(currentSkinIndex);
  const isCarouselChangeInProgress = useRef(false);

  const itemWidth = ITEM_WIDTH;
  const totalItems = skinList.length;

  // Initialize scroll position on mount
  useEffect(() => {
    if (!hasInitialized.current && scrollViewRef.current) {
      hasInitialized.current = true;
      const initialScroll = currentSkinIndex * itemWidth;
      lastCarouselIndex.current = currentSkinIndex;
      previousPropIndex.current = currentSkinIndex;
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ x: initialScroll, animated: false });
      }, 100);
    }
  }, [currentSkinIndex, itemWidth]);

  // Handle external changes to currentSkinIndex (not from carousel interaction)
  // biome-ignore lint/correctness/useExhaustiveDependencies: previousIndex is a stable shared value reference
  useEffect(() => {
    // Skip if a carousel change is in progress (handled by handleIndexChange)
    if (isCarouselChangeInProgress.current) {
      isCarouselChangeInProgress.current = false;
      previousPropIndex.current = currentSkinIndex;
      return;
    }

    // Only scroll if the prop changed AND it doesn't match lastCarouselIndex
    // This means the change came from outside (not from carousel interaction)
    if (
      hasInitialized.current &&
      scrollViewRef.current &&
      currentSkinIndex !== previousPropIndex.current &&
      currentSkinIndex !== lastCarouselIndex.current
    ) {
      isScrollingProgrammatically.current = true;
      previousIndex.value = currentSkinIndex;
      lastCarouselIndex.current = currentSkinIndex;
      previousPropIndex.current = currentSkinIndex;
      scrollViewRef.current.scrollTo({ x: currentSkinIndex * itemWidth, animated: true });
      setTimeout(() => {
        isScrollingProgrammatically.current = false;
      }, 500);
    } else {
      // Update previousPropIndex even if we don't scroll, to track prop changes
      previousPropIndex.current = currentSkinIndex;
    }
  }, [currentSkinIndex, itemWidth]);

  const handleIndexChange = (index: number) => {
    if (isScrollingProgrammatically.current) return;
    // Mark that this is a carousel-initiated change
    isCarouselChangeInProgress.current = true;
    // Update refs synchronously before calling onSkinChange
    // This ensures the effect won't run when the prop updates
    lastCarouselIndex.current = index;
    previousPropIndex.current = index;
    onSkinChange(index);
    Haptics.selectionAsync();
  };

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;

      const currentIndex = Math.round(event.contentOffset.x / itemWidth);
      const clampedIndex = Math.max(0, Math.min(currentIndex, totalItems - 1));

      if (clampedIndex !== previousIndex.value) {
        previousIndex.value = clampedIndex;
        scheduleOnRN(handleIndexChange, clampedIndex);
      }
    },
  });

  const handleMomentumScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const scrollXValue = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(scrollXValue / itemWidth);
    const clampedIndex = Math.max(0, Math.min(currentIndex, totalItems - 1));
    handleIndexChange(clampedIndex);
  };

  return (
    <>
      <Animated.ScrollView
        ref={scrollViewRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        snapToInterval={itemWidth}
        snapToAlignment="start"
        decelerationRate="fast"
        onMomentumScrollEnd={handleMomentumScrollEnd}
        style={styles.container}
        removeClippedSubviews={false}
      >
        {skinList.map((skin, index) => (
          <StyleCarouselItem
            key={skin.title}
            skin={skin}
            onPress={() => {
              isScrollingProgrammatically.current = true;
              isCarouselChangeInProgress.current = true;
              lastCarouselIndex.current = index;
              previousPropIndex.current = index; // Update to prevent effect from running
              onSkinChange(index);
              Haptics.selectionAsync();
              scrollViewRef.current?.scrollTo({ x: index * itemWidth, animated: true });
              setTimeout(() => {
                isScrollingProgrammatically.current = false;
              }, 500);
            }}
          />
        ))}
      </Animated.ScrollView>
      <View style={styles.centerRing} pointerEvents="none">
        <View style={styles.centerRingInner} />
      </View>
      <Animated.View style={styles.labelContainer}>
        <Animated.Text style={styles.label}>{skinList[currentSkinIndex].title}</Animated.Text>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create((theme) => ({
  container: {
    position: "absolute",
    bottom: 180,
    width: SCREEN_WIDTH,
  },
  scrollContent: {
    paddingHorizontal: CONTENT_PADDING,
  },
  centerRing: {
    position: "absolute",
    bottom: 176,
    left: SCREEN_WIDTH / 2 - (CIRCLE_SIZE + 8) / 2,
    width: CIRCLE_SIZE + 8,
    height: CIRCLE_SIZE + 8,
    justifyContent: "center",
    alignItems: "center",
  },
  centerRingInner: {
    width: CIRCLE_SIZE + 8,
    height: CIRCLE_SIZE + 8,
    borderRadius: (CIRCLE_SIZE + 8) / 2,
    borderWidth: 4,
    borderColor: theme.colors.secondary,
  },
  labelContainer: {
    position: "absolute",
    bottom: 160,
    width: SCREEN_WIDTH,
    alignItems: "center",
  },
  label: {
    fontFamily: theme.font.bold,
    fontSize: 12,
    color: theme.colors.secondary,
    textAlign: "center",
  },
}));
