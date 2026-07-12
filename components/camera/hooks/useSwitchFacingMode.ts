import { type Dispatch, type SetStateAction, useCallback } from "react";
import { type ModelDefinition } from "@decartai/sdk";
import type { MediaStream } from "@livekit/react-native-webrtc";
import type { FacingMode } from "../Camera.types";

type UseSwitchFacingModeParams = {
  facingMode: FacingMode;
  model: ModelDefinition;
  localMediaStream: MediaStream | null;
  setFacingMode: Dispatch<SetStateAction<FacingMode>>;
  switchCameraWebRTC: (facingMode: FacingMode) => Promise<void>;
};

export function useSwitchFacingMode(params: UseSwitchFacingModeParams) {
  const { facingMode, setFacingMode, switchCameraWebRTC } = params;

  const switchFacingMode = useCallback(
    async (targetFacingMode: FacingMode) => {
      if (facingMode === targetFacingMode) return;

      await switchCameraWebRTC(targetFacingMode);
      setFacingMode(targetFacingMode);
    },
    [facingMode, setFacingMode, switchCameraWebRTC],
  );

  return { switchFacingMode };
}
