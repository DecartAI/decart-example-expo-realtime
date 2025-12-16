import { useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ONBOARDING_SHOWN_KEY = "camera_onboarding_shown";

export function useCameraOnboarding() {
  const [showOnboarding, setShowOnboarding] = useState(false);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        // If the onboarding has been shown before, don't show it again.
        const hasShownOnboarding = await AsyncStorage.getItem(ONBOARDING_SHOWN_KEY);
        setShowOnboarding(hasShownOnboarding === null);
      } catch (error) {
        console.error("Error checking onboarding status:", error);
      }
    };

    checkOnboardingStatus();
  }, []);

  const dismissOnboarding = async () => {
    try {
      await AsyncStorage.setItem(ONBOARDING_SHOWN_KEY, "true");
      setShowOnboarding(false);
    } catch (error) {
      console.error("Error saving onboarding status:", error);
      // Still hide the onboarding even if saving fails
      setShowOnboarding(false);
    }
  };

  return {
    showOnboarding,
    dismissOnboarding,
  };
}
