import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { Satoshi } from "@/lib/theme/Font";

const onboardingText = "Swipe to change realities";
const dismissText = "Tap anywhere to continue";
const explanationText = "Swipe left or right to change the reality of your video";

const handImage = require("@/assets/icons/hand.png");

interface CameraOnboardingProps {
  onDismiss: () => void;
}

export function CameraOnboarding({ onDismiss }: CameraOnboardingProps) {
  const translateX = useSharedValue(-60);
  const dismissTextOpacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateX.value, [-60, -40, 40, 60], [0, 1, 1, 0]);
    return {
      transform: [{ translateX: translateX.value }],
      opacity,
    };
  });

  const dismissTextAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: dismissTextOpacity.value,
    };
  });

  useEffect(() => {
    translateX.value = withRepeat(
      withSequence(
        withTiming(60, { duration: 1750, easing: Easing.bezier(0.25, 0.1, 0.25, 1.0) }),
        withDelay(150, withTiming(-60, { duration: 0 })),
      ),
      -1,
      false,
    );

    // Fade in dismiss text after 5 seconds
    dismissTextOpacity.value = withDelay(5000, withTiming(1, { duration: 500, easing: Easing.ease }));
  }, [translateX, dismissTextOpacity]);

  return (
    <Pressable onPress={onDismiss} style={styles.overlay}>
      <View style={{ alignItems: "center" }}>
        <Animated.Image source={handImage} style={[styles.handImage, animatedStyle]} aria-hidden={true} />

        <Text style={styles.swipeText} maxFontSizeMultiplier={2}>
          {onboardingText}
        </Text>

        <Animated.Text
          style={[styles.dismissText, dismissTextAnimatedStyle]}
          maxFontSizeMultiplier={2}
          aria-label={explanationText}
        >
          {dismissText}
        </Animated.Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.8)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  handImage: {
    width: 80 * (rt.fontScale > 1.4 ? 1.4 : rt.fontScale),
    height: 80 * (rt.fontScale > 1.4 ? 1.4 : rt.fontScale),
    marginBottom: 30,
  },
  swipeText: {
    color: "#fff",
    fontSize: 26,
    paddingHorizontal: rt.fontScale > 1.4 ? 10 : 80,
    lineHeight: 34,
    textAlign: "center",
    fontFamily: Satoshi.bold,
  },
  dismissText: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 16,
    textAlign: "center",
    fontFamily: Satoshi.medium,
    marginTop: 20,
  },
}));
