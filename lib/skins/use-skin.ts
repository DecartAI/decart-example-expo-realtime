import { useCallback, useEffect, useMemo, useState } from "react";
import { useSkinAudio } from "@/lib/audio/use-skin-audio";
import { getSkinList, type Skin } from "@/lib/skins/get-skin-list";

export const useSkin = (isReady: boolean, modelName: string) => {
  const skinAudio = useSkinAudio();
  const skinList = useMemo(() => getSkinList(modelName), [modelName]);
  const [currentSkin, setCurrentSkin] = useState<Skin>(skinList[0]);
  const [skinIndex, setSkinIndex] = useState(0);

  const switchSkin = useCallback(
    (direction: "next" | "prev") => {
      const newIndex =
        direction === "next" ? (skinIndex + 1) % skinList.length : (skinIndex - 1 + skinList.length) % skinList.length;

      setSkinIndex(newIndex);
      setCurrentSkin(skinList[newIndex]);

      if (skinList[newIndex].sound) {
        skinAudio.playTrack(skinList[newIndex].sound);
      }
    },
    [skinIndex, skinAudio, skinList],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: run on mount only
  useEffect(() => {
    if (isReady && currentSkin.sound) {
      skinAudio.playTrack(currentSkin.sound);
    }
  }, [isReady]);

  // Keep skinIndex in sync when currentSkin changes externally
  useEffect(() => {
    const foundIndex = skinList.findIndex((skin) => skin.title === currentSkin.title);
    if (foundIndex !== -1 && foundIndex !== skinIndex) {
      setSkinIndex(foundIndex);
    }
  }, [currentSkin, skinIndex, skinList]);

  // Reset to first skin when model changes
  useEffect(() => {
    setCurrentSkin(skinList[0]);
    setSkinIndex(0);
  }, [skinList]);

  return {
    currentSkin,
    setCurrentSkin,
    skinIndex,
    switchSkin,
    audioControls: skinAudio,
    stopAudio: skinAudio.stopAudio,
    skinList,
  };
};
