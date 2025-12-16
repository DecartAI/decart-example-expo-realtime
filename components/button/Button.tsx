import { Text, TouchableOpacity, TouchableOpacityProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { Satoshi } from "@/lib/theme/Font";

interface ButtonProps extends TouchableOpacityProps {
  text: string;
}

export function Button({ text, ...props }: ButtonProps) {
  return (
    <TouchableOpacity {...props} style={[styles.button, props.style]} activeOpacity={0.8}>
      <Text style={styles.buttonText} maxFontSizeMultiplier={2.3}>
        {text}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create((theme, rt) => ({
  button: {
    backgroundColor: "#fff",
    paddingHorizontal: 60,
    paddingVertical: 16 * (rt.fontScale > 1.4 ? 1.2 : 1),
    width: "100%",
    borderRadius: 100,
  },
  buttonText: {
    fontSize: 18,
    fontFamily: Satoshi.medium,
    color: "#000",
    textAlign: "center",
  },
}));
