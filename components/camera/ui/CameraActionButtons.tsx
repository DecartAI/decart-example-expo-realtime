import React, { useMemo } from "react";
import { Image, TouchableOpacity, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import * as Haptics from "expo-haptics";
import { SymbolView } from "expo-symbols";
import type { useSkinAudio } from "@/lib/audio/use-skin-audio";
import type { ViewMode } from "@/lib/recording/types";
import type { Skin } from "@/lib/skins/get-skin-list";

const soundIcon = require("@/assets/icons/sound.png");
const soundOffIcon = require("@/assets/icons/sound-slash.png");

interface CameraActionButtonsProps {
  viewMode: ViewMode;
  audioControls: ReturnType<typeof useSkinAudio>;
  currentSkin: Skin;
  onSwitchCamera: () => void;
  onToggleViewMode: () => void;
}

interface ActionButtonConfig {
  key: string;
  onPress: () => void;
  accessibilityLabel: string;
  accessibilityHint: string;
  icon: React.ReactNode;
  shouldHide?: boolean;
}

export function CameraActionButtons(props: CameraActionButtonsProps) {
  const { viewMode, audioControls, currentSkin, onSwitchCamera, onToggleViewMode } = props;

  const handleAudioToggle = async () => {
    const isMuted = await audioControls.toggleMute();

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    if (isMuted) {
      audioControls.stopAudio();
    } else if (!isMuted && currentSkin.sound) {
      audioControls.playTrack(currentSkin.sound, true);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: we don't need the other dependencies
  const buttons: ActionButtonConfig[] = useMemo(
    () => [
      {
        key: "switchCamera",
        onPress: onSwitchCamera,
        accessibilityLabel: "Switch camera",
        accessibilityHint: "Switch between front and back camera",
        icon: (
          <SymbolView
            name="arrow.left.arrow.right"
            fallback={<MaterialIcons name="flip-camera-ios" size={24} color="white" />}
            tintColor="#fff"
          />
        ),
      },
      {
        key: "viewMode",
        onPress: onToggleViewMode,
        accessibilityLabel: "Toggle view mode",
        accessibilityHint: "Switch between single and picture-in-picture view",
        icon: (
          <SymbolView
            name={getViewModeIconSymbolName(viewMode)}
            fallback={<MaterialIcons name={getViewModeIconMaterialIconName(viewMode)} size={24} color="white" />}
            tintColor="#fff"
          />
        ),
      },
      {
        key: "audio",
        onPress: handleAudioToggle,
        accessibilityLabel: !audioControls.muted ? "Disable style audio" : "Enable style audio",
        accessibilityHint: "Toggle style audio on/off",
        icon: <Image source={!audioControls.muted ? soundIcon : soundOffIcon} style={{ width: 24, height: 24 }} />,
        shouldHide: !currentSkin.sound,
      },
    ],
    [viewMode, audioControls],
  );

  return (
    <View style={styles.container}>
      {buttons
        .filter((button) => !button.shouldHide)
        .map((button) => {
          const { key, ...buttonProps } = button;
          return <ActionButton key={key} {...buttonProps} />;
        })}
    </View>
  );
}

interface ActionButtonProps extends ActionButtonConfig {}

function ActionButton({ onPress, accessibilityLabel, accessibilityHint, icon }: ActionButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      style={styles.button}
    >
      <BlurView intensity={5} tint="systemThinMaterialDark" style={styles.blurView}>
        {icon}
      </BlurView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    position: "absolute",
    top: rt.insets.top + 23,
    right: 20,
    zIndex: 10000,
    display: "flex",
    gap: 8,
  },
  button: {
    borderRadius: 100,
  },
  blurView: {
    borderRadius: 100,
    padding: 10,
    overflow: "hidden",
  },
}));

const getViewModeIconSymbolName = (viewMode: ViewMode) => {
  switch (viewMode) {
    case "pip":
      return "pip";
    case "vertical":
      return "rectangle.bottomhalf.filled";
    case "horizontal":
      return "rectangle.righthalf.fill";
    default:
      return "rectangle.split.2x2";
  }
};

const getViewModeIconMaterialIconName = (viewMode: ViewMode) => {
  switch (viewMode) {
    case "pip":
      return "picture-in-picture-alt";
    case "vertical":
      return "border-horizontal";
    case "horizontal":
      return "border-vertical";
    default:
      return "grid-view";
  }
};
