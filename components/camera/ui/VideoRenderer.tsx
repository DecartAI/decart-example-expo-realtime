import { useEffect } from "react";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { MediaStream, RTCView } from "@livekit/react-native-webrtc";
import * as Haptics from "expo-haptics";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Satoshi } from "@/lib/theme/Font";
import type { ViewMode } from "../../../lib/recording/types";
import type { FacingMode } from "../Camera.types";

interface VideoRendererProps {
  facingMode: FacingMode;
  localMediaStream: MediaStream | null;
  remoteMediaStream: MediaStream | null;
  isConnecting: boolean;
  connectionState: string;
  viewMode: ViewMode;
  onSwipeLeft: () => void;
  onSwipeRight: () => void;
}

export function VideoRenderer({
  facingMode,
  localMediaStream,
  remoteMediaStream,
  isConnecting,
  connectionState,
  viewMode,
  onSwipeLeft,
  onSwipeRight,
}: VideoRendererProps) {
  // Animation values for loading indicator
  const pulseOpacity = useSharedValue(0);
  const dotScale1 = useSharedValue(0.8);
  const dotScale2 = useSharedValue(0.8);
  const dotScale3 = useSharedValue(0.8);

  // Gesture handlers
  const panGesture = Gesture.Pan().onEnd((event) => {
    const { translationX } = event;
    const threshold = 50;

    if (translationX > threshold) {
      // Swipe left - next skin
      runOnJS(onSwipeLeft)();
    } else if (translationX < -threshold) {
      // Swipe right - previous skin
      runOnJS(onSwipeRight)();
    }

    runOnJS(Haptics.selectionAsync)();
  });

  // Show local stream when no remote stream available
  const showFullScreenLocal = !remoteMediaStream;

  const showLoadingIndicator = showFullScreenLocal && isConnecting;

  // Start animations when loading indicator should be shown
  useEffect(() => {
    if (showLoadingIndicator) {
      // Pulse animation for background
      pulseOpacity.value = withRepeat(
        withTiming(0.12, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      );

      // Staggered dot animations
      dotScale1.value = withRepeat(
        withSequence(
          withTiming(1.2, { duration: 600, easing: Easing.out(Easing.ease) }),
          withTiming(0.8, { duration: 600, easing: Easing.in(Easing.ease) }),
        ),
        -1,
        false,
      );

      dotScale2.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 200 }),
          withTiming(1.2, { duration: 600, easing: Easing.out(Easing.ease) }),
          withTiming(0.8, { duration: 600, easing: Easing.in(Easing.ease) }),
        ),
        -1,
        false,
      );

      dotScale3.value = withRepeat(
        withSequence(
          withTiming(0.8, { duration: 400 }),
          withTiming(1.2, { duration: 600, easing: Easing.out(Easing.ease) }),
          withTiming(0.8, { duration: 600, easing: Easing.in(Easing.ease) }),
        ),
        -1,
        false,
      );
    } else {
      // Stop animations
      pulseOpacity.value = withTiming(0, { duration: 500 });
      dotScale1.value = withTiming(0.8, { duration: 300 });
      dotScale2.value = withTiming(0.8, { duration: 300 });
      dotScale3.value = withTiming(0.8, { duration: 300 });
    }
  }, [showLoadingIndicator]);

  // Animated styles
  const pulseBackgroundStyle = useAnimatedStyle(() => ({
    opacity: pulseOpacity.value,
  }));

  const dot1Style = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale1.value }],
  }));

  const dot2Style = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale2.value }],
  }));

  const dot3Style = useAnimatedStyle(() => ({
    transform: [{ scale: dotScale3.value }],
  }));

  if (!localMediaStream && !remoteMediaStream) {
    return <View style={styles.container} />;
  }

  return (
    <GestureDetector gesture={panGesture}>
      <View style={styles.container}>
        {/* Vertical split mode - 50/50 */}
        {viewMode === "vertical" && !showFullScreenLocal && remoteMediaStream && localMediaStream ? (
          <>
            {/* Top half - Remote/Transformed stream */}
            <View style={styles.verticalTopContainer}>
              <RTCView
                mirror={facingMode === "user"}
                objectFit="cover"
                streamURL={remoteMediaStream.toURL()}
                zOrder={0}
                style={styles.verticalVideo}
              />
            </View>
            {/* Bottom half - Local stream */}
            <View style={styles.verticalBottomContainer}>
              <RTCView
                mirror={facingMode === "user"}
                objectFit="cover"
                streamURL={localMediaStream.toURL()}
                zOrder={0}
                style={styles.verticalVideo}
              />
            </View>
          </>
        ) : viewMode === "horizontal" && !showFullScreenLocal && remoteMediaStream && localMediaStream ? (
          /* Horizontal split mode - side by side */
          <>
            {/* Left half of screen - Shows transformed stream (full-height, cropped to left half) */}
            <View style={styles.horizontalLeftContainer}>
              <RTCView
                mirror={facingMode === "user"}
                objectFit="cover"
                streamURL={remoteMediaStream.toURL()}
                zOrder={0}
                style={styles.horizontalVideoLeft}
              />
            </View>
            {/* Right half of screen - Shows local stream (full-height, cropped to right half) */}
            <View style={styles.horizontalRightContainer}>
              <RTCView
                mirror={facingMode === "user"}
                objectFit="cover"
                streamURL={localMediaStream.toURL()}
                zOrder={0}
                style={styles.horizontalVideoRight}
              />
            </View>
          </>
        ) : (
          /* Standard single video mode */
          <RTCView
            mirror={facingMode === "user"}
            objectFit={"cover"}
            streamURL={showFullScreenLocal ? localMediaStream?.toURL() : remoteMediaStream?.toURL()}
            zOrder={0}
            style={styles.video}
          />
        )}

        {/* Loading Indicator Overlay - not shown in split modes */}
        {showLoadingIndicator && (
          <Animated.View entering={FadeIn.delay(25)} exiting={FadeOut} style={styles.loadingOverlay}>
            {/* Subtle fullscreen overlay for text visibility */}
            <View style={styles.textVisibilityOverlay} />

            {/* Subtle pulse background */}
            <Animated.View style={[styles.pulseBackground, pulseBackgroundStyle]} />

            {/* Loading content */}
            <View style={styles.loadingContent}>
              <Text style={styles.loadingText} maxFontSizeMultiplier={2.3}>
                {connectionState === "reconnecting" ? "Reconnecting..." : "Warming up"}
              </Text>

              <View style={styles.dotsContainer}>
                <Animated.View style={[styles.dot, dot1Style]} />
                <Animated.View style={[styles.dot, dot2Style]} />
                <Animated.View style={[styles.dot, dot3Style]} />
              </View>
            </View>
          </Animated.View>
        )}

        {/* Picture-in-Picture overlay for local stream */}
        {viewMode === "pip" && !showFullScreenLocal && remoteMediaStream && localMediaStream && (
          <Animated.View entering={FadeIn.delay(200)} exiting={FadeOut} style={styles.pipContainer}>
            <RTCView
              mirror={facingMode === "user"}
              objectFit="cover"
              streamURL={localMediaStream.toURL()}
              zOrder={1}
              style={styles.pipVideo}
            />
          </Animated.View>
        )}
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  video: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  loadingOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    pointerEvents: "none",
  },
  textVisibilityOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.15)", // Very subtle overlay for text visibility
  },
  pulseBackground: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "#000",
  },
  loadingContent: {
    alignItems: "center",
    marginTop: 400,
    top: 82.5,
    gap: 2 * rt.fontScale,
  },
  loadingText: {
    fontSize: 16,
    color: "rgba(255, 255, 255, 0.8)",
    marginBottom: 24,
    textAlign: "center",
    fontFamily: Satoshi.regular,
    letterSpacing: 0.5,
  },
  dotsContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8 * rt.fontScale,
  },
  dot: {
    width: 6 * rt.fontScale,
    height: 6 * rt.fontScale,
    borderRadius: 3 * rt.fontScale,
    backgroundColor: "rgba(255, 255, 255, 0.6)",
  },
  pipContainer: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: "46%",
    aspectRatio: 9 / 16,
    overflow: "hidden",
  },
  pipVideo: {
    width: "100%",
    height: "100%",
  },
  verticalTopContainer: {
    flex: 1,
  },
  verticalBottomContainer: {
    flex: 1,
  },
  verticalVideo: {
    width: "100%",
    height: "100%",
  },
  horizontalLeftContainer: {
    position: "absolute",
    left: 0,
    top: 0,
    width: "50%",
    height: "100%",
    overflow: "hidden",
  },
  horizontalRightContainer: {
    position: "absolute",
    right: 0,
    top: 0,
    width: "50%",
    height: "100%",
    overflow: "hidden",
  },
  horizontalVideoLeft: {
    position: "absolute",
    left: 0,
    width: "200%",
    height: "100%",
  },
  horizontalVideoRight: {
    position: "absolute",
    right: 0,
    width: "200%",
    height: "100%",
  },
}));
