import { View } from "react-native";
import Camera from "@/components/camera/Camera";

export default function CameraScreen() {
  return (
    <View style={{ flex: 1 }}>
      <Camera />
    </View>
  );
}
