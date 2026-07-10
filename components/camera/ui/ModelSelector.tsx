import { Text, TouchableOpacity, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  interpolate,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import type { ModelDefinition } from "@decartai/sdk";
import { models } from "@decartai/sdk";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";

const CONTAINER_WIDTH = 180;
const CONTAINER_HEIGHT = 40;
const TAB_WIDTH = CONTAINER_WIDTH / 2;

const SPRING_CONFIG = {
  damping: 20,
  stiffness: 200,
  mass: 0.5,
};

interface ModelSelectorProps {
  currentModel: string;
  onModelChange: (model: ModelDefinition) => void;
}

export function ModelSelector(props: ModelSelectorProps) {
  const { currentModel, onModelChange } = props;

  const isRestyleActive = currentModel === "lucy-restyle-2";
  const slideProgress = useSharedValue(isRestyleActive ? 0 : 1);
  const scaleValue = useSharedValue(1);

  const isRestyleActiveValue = useDerivedValue(() => (currentModel === "lucy-restyle-2" ? 0 : 1), [currentModel]);

  useAnimatedReaction(
    () => isRestyleActiveValue.value,
    (targetProgress) => {
      slideProgress.value = withSpring(targetProgress, SPRING_CONFIG);
    },
  );

  const handleTabPress = (modelName: "lucy-restyle-2" | "lucy-latest") => {
    if (currentModel === modelName) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const targetProgress = modelName === "lucy-restyle-2" ? 0 : 1;
    slideProgress.value = withSpring(targetProgress, SPRING_CONFIG);

    scaleValue.value = withSpring(0.95, { damping: 25, stiffness: 400 }, () => {
      scaleValue.value = withSpring(1, SPRING_CONFIG);
    });

    const newModel = models.realtime(modelName);
    onModelChange(newModel);
  };

  const indicatorAnimatedStyle = useAnimatedStyle(() => {
    const translateX = interpolate(slideProgress.value, [0, 1], [2, TAB_WIDTH + 2]);

    return {
      transform: [{ translateX }, { scale: scaleValue.value }],
    };
  });

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.container}>
      <View style={styles.tabsContainer}>
        <BlurView intensity={100} tint="light" style={styles.blurBackground}>
          <Animated.View style={[styles.activeIndicator, indicatorAnimatedStyle]} />

          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTabPress("lucy-restyle-2")}
            activeOpacity={0.7}
            accessibilityRole="tab"
            accessibilityLabel="Restyle mode"
            accessibilityState={{ selected: isRestyleActive }}
          >
            <Text style={[styles.tabText, isRestyleActive && styles.activeTabText]}>Restyle</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tab}
            onPress={() => handleTabPress("lucy-latest")}
            activeOpacity={0.7}
            accessibilityRole="tab"
            accessibilityLabel="Edit mode"
            accessibilityState={{ selected: !isRestyleActive }}
          >
            <Text style={[styles.tabText, !isRestyleActive && styles.activeTabText]}>Edit</Text>
          </TouchableOpacity>
        </BlurView>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create((_theme, rt) => ({
  container: {
    position: "absolute",
    top: rt.insets.top + 23,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 9999,
  },
  tabsContainer: {
    width: CONTAINER_WIDTH,
    height: CONTAINER_HEIGHT,
  },
  blurBackground: {
    width: "100%",
    height: "100%",
    borderRadius: CONTAINER_HEIGHT / 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    overflow: "hidden",
  },
  activeIndicator: {
    position: "absolute",
    width: TAB_WIDTH - 4,
    height: CONTAINER_HEIGHT - 4,
    borderRadius: (CONTAINER_HEIGHT - 4) / 2,
    backgroundColor: "#ffffff",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    zIndex: 1,
  },
  tabText: {
    fontSize: 15,
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.5)",
    fontFamily: "Satoshi-Bold",
  },
  activeTabText: {
    color: "#000000",
  },
}));
