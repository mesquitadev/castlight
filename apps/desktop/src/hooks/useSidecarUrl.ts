import { useState, useEffect } from "react";
import { SIDECAR_PORT } from "@castlight/shared";
import { SIDECAR_LOCAL_URL, resolveSidecarIp } from "../lib/sidecar";

export function useSidecarUrl() {
  const [baseUrl, setBaseUrl] = useState(SIDECAR_LOCAL_URL);

  useEffect(() => {
    resolveSidecarIp().then((ip) => {
      setBaseUrl(`http://${ip}:${SIDECAR_PORT}`);
    });
  }, []);

  return baseUrl;
}
