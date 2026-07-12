// Registers LiveKit's WebRTC globals before any realtime code runs.
// Must be imported before the app/router entrypoint (see index.ts).
import { registerGlobals } from "@livekit/react-native";

registerGlobals();
