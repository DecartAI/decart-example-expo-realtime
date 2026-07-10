import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, type AppStateStatus, Platform, Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { StyleSheet } from "react-native-unistyles";
import { type ModelDefinition, models } from "@decartai/sdk";
import { getSkinList } from "@/lib/skins/get-skin-list";
import { useSkin } from "@/lib/skins/use-skin";
import type { ViewMode } from "../../lib/recording/types";
import type { FacingMode } from "./Camera.types";
import { useCameraOnboarding } from "./hooks/useCameraOnboarding";
import { useSwitchFacingMode } from "./hooks/useSwitchFacingMode";
import { useWebRTC } from "./hooks/useWebRTC";
import { CameraActionButtons } from "./ui/CameraActionButtons";
import { CameraOnboarding } from "./ui/CameraOnboarding";
import { ModelSelector } from "./ui/ModelSelector";
import { StyleCarousel } from "./ui/style-carousel/StyleCarousel";
import { VideoRenderer } from "./ui/VideoRenderer";

export default function Camera() {
  const [facingMode, setFacingMode] = useState<FacingMode>("environment");
  const [viewMode, setViewMode] = useState<ViewMode>("transformed");
  const [model, setModel] = useState<ModelDefinition>(models.realtime("lucy-restyle-2"));

  const appStateRef = useRef(AppState.currentState);
  const isInitialMount = useRef(true);

  const {
    localMediaStream,
    remoteMediaStream,
    isConnecting,
    connectionState,
    realtimeClientRef,
    initializeWebRTC,
    cleanupWebRTC,
    handleForegroundReconnection,
    switchCamera: switchCameraWebRTC,
  } = useWebRTC({ model, facingMode });

  const { switchFacingMode } = useSwitchFacingMode({
    facingMode,
    model,
    localMediaStream,
    setFacingMode,
    switchCameraWebRTC,
  });

  const { currentSkin, switchSkin, setCurrentSkin, skinIndex, audioControls, stopAudio, skinList } = useSkin(
    connectionState === "connected",
    model.name,
  );
  const { showOnboarding, dismissOnboarding } = useCameraOnboarding();

  // Initial setup
  // biome-ignore lint/correctness/useExhaustiveDependencies: we only need to initialize once, initially
  useEffect(() => {
    const start = async () => {
      await initializeWebRTC({ model, facingMode });
    };

    start();

    return () => {
      realtimeClientRef.current?.disconnect();
    };
  }, [initializeWebRTC]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: we don't need the other dependencies
  const switchCamera = useCallback(async () => {
    const newFacingMode = facingMode === "user" ? "environment" : "user";
    await switchFacingMode(newFacingMode);
  }, [facingMode, localMediaStream, switchFacingMode]);

  const switchModel = useCallback(
    async (newModel: ModelDefinition) => {
      if (newModel.name === "lucy-latest" && facingMode !== "user") {
        setFacingMode("user");
      }

      stopAudio();
      cleanupWebRTC();

      // Small delay to ensure cleanup completes before state change
      await new Promise((resolve) => setTimeout(resolve, 100));

      setModel(newModel);
    },
    [facingMode, stopAudio, cleanupWebRTC],
  );

  // Reinitialize WebRTC when model changes (but not on initial mount)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const reinitialize = async () => {
      await initializeWebRTC({ model, facingMode });
    };

    reinitialize();
  }, [model.name]);

  const toggleViewMode = useCallback(async () => {
    let newMode: ViewMode;
    switch (viewMode) {
      case "transformed":
        newMode = "pip";
        break;
      case "pip":
        newMode = "vertical";
        break;
      case "vertical":
        if (Platform.OS === "ios") {
          newMode = "horizontal";
        } else {
          newMode = "transformed";
        }
        break;
      case "horizontal":
        newMode = "transformed";
        break;
      default:
        newMode = "transformed";
    }

    setViewMode(newMode);
  }, [viewMode]);

  useEffect(() => {
    if (connectionState === "connected" && currentSkin && realtimeClientRef.current) {
      void realtimeClientRef.current
        .setPrompt(currentSkin.prompt, { enhance: currentSkin.enrich ?? false })
        .catch((error) => {
          console.error("Error setting prompt:", error);
        });
    }
  }, [connectionState, currentSkin, realtimeClientRef]);

  // Handle app state changes
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (appStateRef.current.match(/inactive|background/) && nextAppState === "active") {
        // App has come to the foreground
        void handleForegroundReconnection();
      } else if (appStateRef.current === "active" && nextAppState.match(/inactive|background/)) {
        // App has gone to the background
        cleanupWebRTC();
      }

      appStateRef.current = nextAppState;
    };

    const subscription = AppState.addEventListener("change", handleAppStateChange);

    return () => {
      subscription?.remove();
    };
  }, [cleanupWebRTC, handleForegroundReconnection]);

  const handleSwipeLeft = () => {
    switchSkin("prev");
  };

  const handleSwipeRight = () => {
    switchSkin("next");
  };

  const handleSliderSkinChange = useCallback(
    (targetIndex: number) => {
      if (targetIndex === skinIndex) return;

      // Get the fresh skin list
      const currentSkinList = getSkinList(model.name);
      const targetSkin = currentSkinList[targetIndex];

      if (!targetSkin) {
        console.error(`No skin found at index ${targetIndex} for model ${model.name}`);
        return;
      }

      setCurrentSkin(targetSkin);
      if (targetSkin.sound) {
        audioControls.playTrack(targetSkin.sound);
      }
    },
    [skinIndex, setCurrentSkin, audioControls, model.name],
  );

  if (!localMediaStream) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading camera...</Text>
      </View>
    );
  }

  return (
    <>
      {showOnboarding && connectionState === "connected" && <CameraOnboarding onDismiss={dismissOnboarding} />}

      <View style={styles.container}>
        <VideoRenderer
          facingMode={facingMode}
          localMediaStream={localMediaStream}
          remoteMediaStream={remoteMediaStream}
          isConnecting={isConnecting}
          connectionState={connectionState}
          viewMode={viewMode}
          onSwipeLeft={handleSwipeLeft}
          onSwipeRight={handleSwipeRight}
        />

        <CameraActionButtons
          viewMode={viewMode}
          audioControls={audioControls}
          currentSkin={currentSkin}
          onSwitchCamera={switchCamera}
          onToggleViewMode={toggleViewMode}
        />

        <ModelSelector currentModel={model.name} onModelChange={switchModel} />

        {connectionState === "connected" && (
          <>
            {Platform.OS === "android" ? (
              <StyleCarousel currentSkinIndex={skinIndex} onSkinChange={handleSliderSkinChange} skinList={skinList} />
            ) : (
              <Animated.View entering={FadeIn.delay(300)} exiting={FadeOut} pointerEvents="box-none">
                <StyleCarousel currentSkinIndex={skinIndex} onSkinChange={handleSliderSkinChange} skinList={skinList} />
              </Animated.View>
            )}
          </>
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create(() => ({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000",
  },
  loadingText: {
    fontSize: 18,
    color: "#fff",
  },
}));
