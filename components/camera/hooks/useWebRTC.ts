import { useCallback, useRef, useState } from "react";
import { createDecartClient, type ModelDefinition, type RealTimeClient } from "@decartai/sdk";
import type { MediaStream } from "react-native-webrtc";
import { getMediaStream } from "@/lib/realtime/media-streams";
import { forceCodecInSDP } from "@/lib/realtime/webrtc-utils";
import type { FacingMode } from "../Camera.types";

export function useWebRTC({ model, facingMode }: { model: ModelDefinition; facingMode: FacingMode }) {
  const [localMediaStream, setLocalMediaStream] = useState<MediaStream | null>(null);
  const [remoteMediaStream, setRemoteMediaStream] = useState<MediaStream | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionState, setConnectionState] = useState<string>("disconnected");

  const realtimeClientRef = useRef<RealTimeClient | null>(null);

  const initializeWebRTC = useCallback(
    async ({ model, facingMode }: { model: ModelDefinition; facingMode: FacingMode }) => {
      try {
        const decartClient = createDecartClient({
          apiKey: process.env.EXPO_PUBLIC_DECART_API_KEY as string,
        });

        const originalMediaStream = await getMediaStream(facingMode, {
          fps: model.fps,
          width: model.width,
          height: model.height,
        });
        setLocalMediaStream(originalMediaStream);

        setIsConnecting(true);
        setConnectionState("connecting");

        realtimeClientRef.current = await decartClient.realtime.connect(
          originalMediaStream as unknown as globalThis.MediaStream,
          {
            model,
            onRemoteStream: (stream) => {
              setRemoteMediaStream(stream as unknown as MediaStream);
              setIsConnecting(false);
              setTimeout(() => {
                // Delay 1s as we wait for the stream to be displayed
                setConnectionState("connected");
              }, 1000);
            },
            customizeOffer: (offer: RTCSessionDescriptionInit) => {
              forceCodecInSDP(offer, "VP8");
            },
          },
        );
      } catch (error) {
        console.error("Error setting up camera:", error);
        setIsConnecting(false);
        setConnectionState("failed");
      }
    },
    [],
  );

  const cleanupWebRTC = useCallback(() => {
    setConnectionState("disconnected");
    if (realtimeClientRef.current) {
      realtimeClientRef.current.disconnect();
    }
    setRemoteMediaStream(null);
  }, []);

  // Handle reconnection when app comes back to foreground
  // biome-ignore lint/correctness/useExhaustiveDependencies: <>
  const handleForegroundReconnection = useCallback(async () => {
    if (!localMediaStream) {
      console.warn("No local media stream - cannot reconnect");
      return;
    }

    setIsConnecting(true);
    setConnectionState("reconnecting");

    await initializeWebRTC({ model, facingMode });
  }, [localMediaStream, facingMode]);

  const switchCamera = useCallback((facingMode: "user" | "environment") => {
    if (realtimeClientRef.current) {
      realtimeClientRef.current.setMirror(facingMode === "user");
    }
  }, []);

  return {
    localMediaStream,
    remoteMediaStream,
    isConnecting,
    connectionState,
    realtimeClientRef,
    initializeWebRTC,
    cleanupWebRTC,
    handleForegroundReconnection,
    switchCamera,
  };
}
