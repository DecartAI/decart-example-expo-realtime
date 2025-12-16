import { useCallback, useEffect, useRef, useState } from "react";
import { useAudioPlayer } from "expo-audio";
import { getSkinAudioEnabled, setSkinAudioEnabled } from "@/lib/storage/skin-audio-storage";
import { AUDIO_ASSETS } from "./audio-files";

const getSoundFile = (soundFile: string) => {
  const asset = AUDIO_ASSETS[soundFile as keyof typeof AUDIO_ASSETS];
  if (!asset) {
    console.warn(`Audio file not found: ${soundFile}`);
    return null;
  }
  return asset;
};

export const useSkinAudio = () => {
  const [muted, setMuted] = useState(false);
  const currentTrackRef = useRef<string | null>(null);

  const audioPlayer = useAudioPlayer();

  // Load saved preference on mount
  useEffect(() => {
    getSkinAudioEnabled().then((enabled) => {
      audioPlayer.muted = !enabled;
      audioPlayer.volume = 0.5;
      audioPlayer.loop = true;
      setMuted(!enabled);
    });
  }, [audioPlayer]);

  const playTrack = useCallback(
    async (soundFile: string, force: boolean = false) => {
      if (currentTrackRef.current === soundFile && audioPlayer.playing) {
        return;
      }

      try {
        const soundFileAsset = getSoundFile(soundFile);
        if (!soundFileAsset) {
          throw new Error(`Sound file not found: ${soundFile}`);
        }

        audioPlayer.replace(soundFileAsset);
        currentTrackRef.current = soundFile;

        // Don't play if audio is disabled
        if (muted && !force) {
          return;
        }

        audioPlayer.play();
      } catch (error) {
        console.error("Error playing track:", error);
      }
    },
    [audioPlayer, muted],
  );

  const stopAudio = useCallback(async () => {
    try {
      audioPlayer.pause();
      audioPlayer.seekTo(0);
      currentTrackRef.current = null;
    } catch (error) {
      console.error("Error stopping audio:", error);
    }
  }, [audioPlayer]);

  const toggleMute = useCallback(async () => {
    const isMuted = !muted;

    audioPlayer.muted = isMuted;
    setMuted(isMuted);
    await setSkinAudioEnabled(!isMuted);

    if (!isMuted) {
      audioPlayer.play();
    } else {
      audioPlayer.pause();
    }

    return isMuted;
  }, [audioPlayer, muted]);

  return {
    playTrack,
    stopAudio,
    toggleMute,
    muted,
  };
};
