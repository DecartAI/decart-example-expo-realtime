import { useEffect } from "react";
import { Image, Linking, Platform, ScrollView, Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { BlurView } from "expo-blur";
import { useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import { router } from "expo-router";
import { Button } from "@/components/button/Button";
import { FeatureList } from "@/components/feature-list/FeatureList";
import { Satoshi } from "@/lib/theme/Font";

const permissionThumb = require("@/assets/images/permission-thumb.png");
const permissionTitle = Platform.OS === "ios" ? "Allow Access to\nCamera & Mic" : "Allow Access to Camera & Mic";

export default function PermissionsScreen() {
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [microphonePermission, requestMicrophonePermission] = useMicrophonePermissions();

  const isPermissionDenied = cameraPermission?.status === "denied" || microphonePermission?.status === "denied";
  const isPermissionGranted = cameraPermission?.status === "granted" && microphonePermission?.status === "granted";

  const handleAllowAccess = async () => {
    const isPermissionDenied = cameraPermission?.status === "denied" || microphonePermission?.status === "denied";

    if (isPermissionDenied) {
      await Linking.openSettings();
    } else {
      await requestCameraPermission();
      await requestMicrophonePermission();
    }
  };

  useEffect(() => {
    if (isPermissionGranted) {
      router.replace("/camera");
    }
  }, [isPermissionGranted]);

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
      >
        <Image source={permissionThumb} style={styles.thumb} />

        <Text style={styles.title} maxFontSizeMultiplier={1.3}>
          {permissionTitle}
        </Text>

        <FeatureList features={features} />

        {isPermissionDenied && (
          <Text style={styles.permissionDeniedText}>
            You have declined camera or microphone access. Please enable permissions in your device settings to use the
            app.
          </Text>
        )}
      </ScrollView>

      <View style={styles.buttonContainer}>
        <Button
          text={isPermissionDenied ? "Open Settings" : "Continue"}
          onPress={handleAllowAccess}
          style={{ width: "87.5%" }}
        />
      </View>

      <BlurView intensity={20} tint="systemMaterialDark" style={styles.blurView} />
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    flex: 1,
    backgroundColor: theme.background.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: rt.insets.top + 32,
    alignItems: "center",
  },
  buttonContainer: {
    paddingHorizontal: 20,
    paddingBottom: rt.insets.bottom > 0 ? rt.insets.bottom + 10 : 30,
    alignItems: "center",
  },
  thumb: {
    width: 208,
    height: 208,
    marginBottom: rt.fontScale > 1.4 ? 32 : 52,
  },
  title: {
    marginBottom: rt.fontScale > 1.4 ? 20 : 35,
    color: theme.colors.secondary,
    fontSize: 30,
    fontFamily: theme.font.boldItalic,
    textAlign: "center",
    maxWidth: "75%",
  },
  permissionDeniedText: {
    color: "#FF6666",
    textAlign: "center",
    marginTop: -24,
    marginBottom: 24,
    paddingHorizontal: 24,
    lineHeight: 20,
    fontSize: 14,
    fontFamily: Satoshi.medium,
  },
  blurView: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: rt.insets.top,
  },
}));

const features = [
  {
    thumb: require("@/assets/icons/camera-icon.png"),
    description: "Decart needs access to your camera to create immersive video experience.",
  },
  {
    thumb: require("@/assets/icons/genius-icon.png"),
    description:
      "Recording starts when camera turns on. Your footage is private, visible only to you and never shared.",
  },
];
