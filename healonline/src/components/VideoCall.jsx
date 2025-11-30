import React, { useEffect } from "react";

const VideoCall = () => {
  useEffect(() => {
    const domain = "meet.jit.si";

    const options = {
      roomName: "LIFELINE_HEALTHCARE_DEMO", // you can make this dynamic
      width: "100%",
      height: "100%",
      parentNode: document.getElementById("jitsi-container"),
      interfaceConfigOverwrite: {
        SHOW_JITSI_WATERMARK: false,
      },
    };

    const api = new window.JitsiMeetExternalAPI(domain, options);

    return () => api.dispose();
  }, []);

  return (
    <div
      id="jitsi-container"
      style={{ width: "100vw", height: "100vh" }}
    ></div>
  );
};

export default VideoCall;
