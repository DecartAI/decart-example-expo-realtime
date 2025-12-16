import AsyncStorage from "@react-native-async-storage/async-storage";

const SKIN_AUDIO_ENABLED_KEY = "skin_audio_enabled";

export const getSkinAudioEnabled = async (): Promise<boolean> => {
  try {
    const value = await AsyncStorage.getItem(SKIN_AUDIO_ENABLED_KEY);
    return value === null ? true : value === "true"; // Default to true if not set
  } catch (error) {
    console.error("Error reading skin audio preference:", error);
    return true; // Default to true on error
  }
};

export const setSkinAudioEnabled = async (enabled: boolean): Promise<void> => {
  try {
    await AsyncStorage.setItem(SKIN_AUDIO_ENABLED_KEY, enabled.toString());
  } catch (error) {
    console.error("Error saving skin audio preference:", error);
  }
};
