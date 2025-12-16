import { useEffect } from "react";
import { View } from "react-native";
import { AudioModule } from "expo-audio";
import { useCameraPermissions, useMicrophonePermissions } from "expo-camera";
import { router, useRootNavigationState } from "expo-router";

/**
 * Entry screen that checks permissions and routes accordingly.
 *
 * If permissions are granted, navigates to the camera screen.
 * Otherwise, navigates to the permission request screen.
 */
export default function Index() {
  const [cameraPermission] = useCameraPermissions();
  const [microphonePermission] = useMicrophonePermissions();
  const rootNavigationState = useRootNavigationState();

  const permissionsLoaded =
    cameraPermission !== undefined &&
    cameraPermission !== null &&
    microphonePermission !== undefined &&
    microphonePermission !== null;

  const hasPermissions = cameraPermission?.status === "granted" && microphonePermission?.status === "granted";

  useEffect(() => {
    AudioModule.setAudioModeAsync({
      allowsRecording: false,
      playsInSilentMode: true,
    });
  }, []);

  useEffect(() => {
    if (!rootNavigationState?.key || !permissionsLoaded) return;

    if (hasPermissions) {
      router.replace("/camera");
    } else {
      router.replace("/permission-screen");
    }
  }, [hasPermissions, rootNavigationState?.key, permissionsLoaded]);

  return <View style={{ backgroundColor: "#111", flex: 1 }} />;
}
