import type { ImageSourcePropType, ViewStyle } from "react-native";
import { Image, Text, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export interface FeatureItem {
  thumb: ImageSourcePropType;
  title?: string;
  description: string;
}

interface FeatureListProps {
  features: FeatureItem[];
  style?: ViewStyle;
}

/**
 * Display a list of features in the onboarding screens.
 */
export function FeatureList({ features, style }: FeatureListProps) {
  return (
    <View style={[styles.featureList, style]}>
      {features.map((feature, index) => (
        <View key={index} style={styles.featureItem}>
          <Image source={feature.thumb} style={styles.featureItemThumb} aria-hidden={true} />

          <View style={styles.featureItemContent}>
            {feature.title && <Text style={styles.featureItemTitle}>{feature.title}</Text>}
            <Text style={styles.featureItemDescription}>{feature.description}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  featureList: {
    alignItems: "center",
    gap: 28,
    paddingHorizontal: rt.fontScale > 1.4 ? 20 : 70,
    marginBottom: 52,
  },
  featureItem: {
    flexDirection: rt.fontScale > 1.4 ? "column" : "row",
    alignItems: "center",
    gap: 24,
  },
  featureItemThumb: {
    width: rt.fontScale > 1.4 ? 80 : 40,
    height: rt.fontScale > 1.4 ? 80 : 40,
  },
  featureItemContent: {
    gap: rt.fontScale > 1.4 ? 12 : 4,
  },
  featureItemTitle: {
    color: theme.colors.secondary,
    fontSize: 18,
    fontFamily: theme.font.bold,
    textAlign: rt.fontScale > 1.4 ? "center" : "auto",
  },
  featureItemDescription: {
    color: theme.colors.secondary,
    fontSize: 15,
    fontFamily: theme.font.regular,
    lineHeight: 20,
    textAlign: rt.fontScale > 1.4 ? "center" : "auto",
  },
}));
