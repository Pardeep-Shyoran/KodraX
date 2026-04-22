import {io} from "socket.io-client";

export const initSocket = async () => {
    const options = {
        forceNew: true,
        reconnectionAttempts: Infinity,
        timeout: 10000,
        transports: ['websocket']
    };

    return io(import.meta.env.VITE_CODE_EXECUTION_BACKEND_URL, options);
}