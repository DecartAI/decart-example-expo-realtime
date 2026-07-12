import { mediaDevices } from "@livekit/react-native-webrtc";

export const getMediaStreamConstraints = (
  facingMode: "user" | "environment",
  { fps, width, height }: { fps: number; width: number; height: number },
) => {
  return {
    audio: false,
    video: {
      frameRate: fps,
      facingMode: facingMode,
      width,
      height,
    },
  };
};

export const getMediaTrackConstraints = (
  facingMode: "user" | "environment",
  { fps, width, height }: { fps: number; width: number; height: number },
) => {
  const constraints: ReturnType<typeof getMediaStreamConstraints> = getMediaStreamConstraints(facingMode, {
    fps,
    width,
    height,
  });
  return {
    frameRate: constraints.video.frameRate,
    facingMode: constraints.video.facingMode,
    width: constraints.video.width,
    height: constraints.video.height,
  };
};

export async function getMediaStream(
  facingMode: "user" | "environment" = "user",
  { fps, width, height }: { fps: number; width: number; height: number },
) {
  const mediaStream = await mediaDevices.getUserMedia(getMediaStreamConstraints(facingMode, { fps, width, height }));

  return mediaStream;
}
