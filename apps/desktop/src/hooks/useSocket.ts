import { useEffect, useRef } from "react";
import { io, type Socket } from "socket.io-client";
import { useDispatch } from "react-redux";
import { setScreens } from "../store/slices/screens";
import { setOBSStatus } from "../store/slices/obs";
import type { ServerToClientEvents, ClientToServerEvents } from "@castlight/shared";
import { SIDECAR_WS_PATH } from "@castlight/shared";
import { getSidecarUrl } from "../lib/sidecar";

type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function useSocket(): TypedSocket | null {
  const socketRef = useRef<TypedSocket | null>(null);
  const dispatch = useDispatch();

  useEffect(() => {
    const socket: TypedSocket = io(getSidecarUrl(), {
      path: SIDECAR_WS_PATH,
      transports: ["websocket"],
    });
    socket.on("connect", () => {
      console.log("[socket] connected to sidecar");
    });
    socket.on("screens:updated", (screens) => {
      dispatch(setScreens(screens));
    });
    socket.on("obs:status", (status) => { dispatch(setOBSStatus(status)); });
    socketRef.current = socket;
    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [dispatch]);

  return socketRef.current;
}
