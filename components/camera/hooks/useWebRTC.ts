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
  const connectionGenerationRef = useRef(0);

  const initializeWebRTC = useCallback(
    async ({ model, facingMode }: { model: ModelDefinition; facingMode: FacingMode }) => {
      const connectionGeneration = ++connectionGenerationRef.current;

      try {
        const decartClient = createDecartClient({
          apiKey: process.env.EXPO_PUBLIC_DECART_API_KEY as string,
        });

        const originalMediaStream = await getMediaStream(facingMode, {
          fps: model.fps,
          width: model.width,
          height: model.height,
        });

        if (connectionGeneration !== connectionGenerationRef.current) {
          originalMediaStream.getTracks().forEach((track) => {
            track.stop();
          });
          return;
        }

        setLocalMediaStream(originalMediaStream);

        setIsConnecting(true);
        setConnectionState("connecting");

        const realtimeClient = await decartClient.realtime.connect(
          originalMediaStream as unknown as globalThis.MediaStream,
          {
            model,
            onRemoteStream: (stream) => {
              if (connectionGeneration !== connectionGenerationRef.current) return;

              setRemoteMediaStream(stream as unknown as MediaStream);
              setIsConnecting(false);
              setTimeout(() => {
                if (connectionGeneration !== connectionGenerationRef.current) return;

                // Delay 1s as we wait for the stream to be displayed
                setConnectionState("connected");
              }, 1000);
            },
            customizeOffer: (offer: RTCSessionDescriptionInit) => {
              forceCodecInSDP(offer, "VP8");
            },
            mirror: facingMode === "user",
          },
        );

        if (connectionGeneration !== connectionGenerationRef.current) {
          realtimeClient.disconnect();
          return;
        }

        realtimeClientRef.current = realtimeClient;
      } catch (error) {
        console.error("Error setting up camera:", error);
        if (connectionGeneration === connectionGenerationRef.current) {
          setIsConnecting(false);
          setConnectionState("failed");
        }
      }
    },
    [],
  );

  const cleanupWebRTC = useCallback(() => {
    connectionGenerationRef.current += 1;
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

  const switchCamera = useCallback(
    async (nextFacingMode: "user" | "environment") => {
      connectionGenerationRef.current += 1;
      setIsConnecting(true);
      setConnectionState("reconnecting");
      localMediaStream?.getTracks().forEach((track) => {
        track.stop();
      });
      setLocalMediaStream(null);
      realtimeClientRef.current?.disconnect();
      realtimeClientRef.current = null;
      setRemoteMediaStream(null);

      await initializeWebRTC({ model, facingMode: nextFacingMode });
    },
    [initializeWebRTC, localMediaStream, model],
  );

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
