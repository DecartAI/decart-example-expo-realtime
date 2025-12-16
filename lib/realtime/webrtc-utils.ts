export function forceCodecInSDP(offer: RTCSessionDescriptionInit, preferredCodec: "VP8" | "H264"): void {
  if (!offer.sdp) {
    console.warn("[WebRTC] No SDP available to modify");
    return;
  }

  const lines = offer.sdp.split("\r\n");
  const videoMediaIndex = lines.findIndex((line) => line.startsWith("m=video"));

  if (videoMediaIndex === -1) {
    console.warn("[WebRTC] No video media line found in SDP");
    return;
  }

  // Extract current payload types from m=video line
  const videoLine = lines[videoMediaIndex];
  const videoLineMatch = videoLine.match(/m=video \d+ [\w\/]+(.+)/);
  if (!videoLineMatch) {
    console.warn("[WebRTC] Could not parse video media line");
    return;
  }

  const allPayloadTypes = videoLineMatch[1].trim().split(" ");

  // Find payload types for different codecs and collect all related lines
  const codecPayloadTypes = {
    VP8: [] as string[],
    H264: [] as string[],
    other: [] as string[],
  };

  const codecLines: { [payloadType: string]: string[] } = {};

  // Scan all lines after video media line to categorize payload types and collect related lines
  for (let i = videoMediaIndex + 1; i < lines.length; i++) {
    const line = lines[i];

    // Stop at next media section
    if (line.startsWith("m=")) break;

    if (line.startsWith("a=rtpmap:")) {
      const rtpmapMatch = line.match(/a=rtpmap:(\d+) ([^\/]+)/);
      if (rtpmapMatch) {
        const payloadType = rtpmapMatch[1];
        const codecName = rtpmapMatch[2];

        if (allPayloadTypes.includes(payloadType)) {
          // Initialize lines array for this payload type
          if (!codecLines[payloadType]) {
            codecLines[payloadType] = [];
          }
          codecLines[payloadType].push(line);

          // Categorize codec
          if (codecName === "VP8") {
            codecPayloadTypes.VP8.push(payloadType);
          } else if (codecName === "H264") {
            codecPayloadTypes.H264.push(payloadType);
          } else {
            codecPayloadTypes.other.push(payloadType);
          }
        }
      }
    } else if (line.startsWith("a=fmtp:") || line.startsWith("a=rtcp-fb:")) {
      // Associate fmtp and rtcp-fb lines with their payload type
      const payloadTypeMatch = line.match(/a=(?:fmtp|rtcp-fb):(\d+)/);
      if (payloadTypeMatch) {
        const payloadType = payloadTypeMatch[1];
        if (allPayloadTypes.includes(payloadType)) {
          if (!codecLines[payloadType]) {
            codecLines[payloadType] = [];
          }
          codecLines[payloadType].push(line);
        }
      }
    }
  }

  // Reorder payload types based on preference
  let orderedPayloadTypes: string[];
  if (preferredCodec === "VP8") {
    orderedPayloadTypes = [
      ...codecPayloadTypes.VP8,
      ...codecPayloadTypes.other,
      ...codecPayloadTypes.H264, // H264 last for VP8 preference
    ];
  } else {
    orderedPayloadTypes = [
      ...codecPayloadTypes.H264,
      ...codecPayloadTypes.other,
      ...codecPayloadTypes.VP8, // VP8 last for H264 preference
    ];
  }

  // Filter out any payload types that don't exist in the original list
  orderedPayloadTypes = orderedPayloadTypes.filter((pt) => allPayloadTypes.includes(pt));

  // Add any remaining payload types that weren't categorized
  const uncategorizedTypes = allPayloadTypes.filter((pt) => !orderedPayloadTypes.includes(pt));
  orderedPayloadTypes.push(...uncategorizedTypes);

  // Update the video media line
  const newVideoLine = videoLine.replace(
    /m=video \d+ [\w\/]+ .+/,
    `m=video 9 UDP/TLS/RTP/SAVPF ${orderedPayloadTypes.join(" ")}`,
  );

  // Rebuild the SDP with reordered codec lines
  const newLines: string[] = [];

  // Copy everything up to and including the video media line
  for (let i = 0; i <= videoMediaIndex; i++) {
    if (i === videoMediaIndex) {
      newLines.push(newVideoLine);
    } else {
      newLines.push(lines[i]);
    }
  }

  // Add codec-related lines in the new order
  for (const payloadType of orderedPayloadTypes) {
    if (codecLines[payloadType]) {
      newLines.push(...codecLines[payloadType]);
    }
  }

  // Add any remaining non-codec lines after the video section
  let inVideoSection = false;
  for (let i = videoMediaIndex + 1; i < lines.length; i++) {
    const line = lines[i];

    if (line.startsWith("m=")) {
      inVideoSection = false;
    } else if (i === videoMediaIndex + 1) {
      inVideoSection = true;
    }

    // Skip codec-related lines in video section (we already added them in order)
    if (
      inVideoSection &&
      (line.startsWith("a=rtpmap:") || line.startsWith("a=fmtp:") || line.startsWith("a=rtcp-fb:"))
    ) {
      const payloadTypeMatch = line.match(/a=(?:rtpmap|fmtp|rtcp-fb):(\d+)/);
      if (payloadTypeMatch && allPayloadTypes.includes(payloadTypeMatch[1])) {
        continue; // Skip this line as we already added it
      }
    }

    newLines.push(line);
  }

  offer.sdp = newLines.join("\r\n");
}
