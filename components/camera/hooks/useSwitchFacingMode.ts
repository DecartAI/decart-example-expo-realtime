import { type Dispatch, type SetStateAction, useCallback } from "react";
import { type ModelDefinition } from "@decartai/sdk";
import type { MediaStream } from "react-native-webrtc";
import { getMediaTrackConstraints } from "@/lib/realtime/media-streams";
import type { FacingMode } from "../Camera.types";

type UseSwitchFacingModeParams = {
  facingMode: FacingMode;
  model: ModelDefinition;
  localMediaStream: MediaStream | null;
  setFacingMode: Dispatch<SetStateAction<FacingMode>>;
  switchCameraWebRTC: (facingMode: FacingMode) => void;
};

export function useSwitchFacingMode(params: UseSwitchFacingModeParams) {
  const { facingMode, model, localMediaStream, setFacingMode, switchCameraWebRTC } = params;

  const switchFacingMode = useCallback(
    async (targetFacingMode: FacingMode, targetModel?: ModelDefinition) => {
      if (facingMode === targetFacingMode) return;

      const constraintsModel = targetModel ?? model;

      if (!localMediaStream) {
        switchCameraWebRTC(targetFacingMode);
        setFacingMode(targetFacingMode);
        return;
      }

      try {
        switchCameraWebRTC(targetFacingMode);

        await Promise.all(
          localMediaStream.getVideoTracks().map(async (track) => {
            try {
              await track.applyConstraints(
                getMediaTrackConstraints(targetFacingMode, {
                  fps: constraintsModel.fps,
                  width: constraintsModel.width,
                  height: constraintsModel.height,
                }),
              );
            } catch (error) {
              console.error("Error applying camera constraints:", error);
            }
          }),
        );
      } catch (error) {
        console.error("Error switching camera:", error);
      }

      setFacingMode(targetFacingMode);
    },
    [facingMode, localMediaStream, model, setFacingMode, switchCameraWebRTC],
  );

  return { switchFacingMode };
}
