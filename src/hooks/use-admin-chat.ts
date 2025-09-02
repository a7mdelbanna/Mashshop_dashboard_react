import { useEffect, useRef, useState } from "react";
import * as signalR from "@microsoft/signalr";
import { createChatHubConnection } from "../services/chat-hub";
import {
  getAllChatSessions,
  getMessagesBySession,
  closeSession,
  uploadChatImage,
} from "../services/chat-service";
import { ChatSessionDto, ChatMessageDto } from "../types/chat";

export function useAdminChat(
  token: string,
  storeId: string,
  currentUserId: string
) {
  const [sessions, setSessions] = useState<ChatSessionDto[]>([]);
  const [messages, setMessages] = useState<ChatMessageDto[]>([]);
  const [selectedSession, setSelectedSession] = useState<ChatSessionDto | null>(
    null
  );
  const [joined, setJoined] = useState(false);
  const selectedSessionRef = useRef<ChatSessionDto | null>(null);
  const hubRef = useRef<signalR.HubConnection | null>(null);

  useEffect(() => {
    selectedSessionRef.current = selectedSession;
  }, [selectedSession]);

  // Fetch chat sessions once
  useEffect(() => {
    getAllChatSessions(storeId).then((res) => setSessions(res.data));
  }, [storeId]);

  // Initialize SignalR Hub once
  useEffect(() => {
    if (!token) return;

    const hub = createChatHubConnection(token);
    hubRef.current = hub;

    const startHub = async () => {
      try {
        console.log("SignalR: Starting connection...");
        await hub.start();
        console.log("SignalR: Connection started");
      } catch (err) {
        console.error("SignalR: Connection start error", err);
      }
    };

    startHub();

    hub.onclose((error) => console.log("SignalR: Connection closed", error));

    // Handle incoming private messages
    hub.on("ReceivePrivateMessage", (msg: ChatMessageDto) => {
      console.log("SignalR: Received private message", msg);
      if (
        selectedSession &&
        (msg.senderId === selectedSession.customer.id ||
          msg.receiverId === selectedSession.customer.id)
      ) {
        const isSender = msg.senderId === selectedSession.customer.id;
        setMessages((prev) => [...prev, { ...msg, isSender }]);
      }
    });

   hub.on("ReceiveSessionMessage", (msg: ChatMessageDto) => {
  const session = selectedSessionRef.current;

  console.group("SignalR: ReceiveSessionMessage");
  console.log("Incoming message:", msg);
  console.log("Current session:", session);
  console.log("Current user ID:", currentUserId);

  if (!session) {
    console.warn("No session selected. Message ignored.");
    console.groupEnd();
    return;
  }

  console.log("Comparing session ID and customer IDs...");
  const matchesSession =
    msg.senderId === session.customer.id ||
    msg.receiverId === session.customer.id;

  console.log("matchesSession:", matchesSession);

  if (matchesSession) {
    const isSender = msg.senderId === currentUserId;
    console.log("isSender:", isSender);

    setMessages((prev) => {
      const updated = [...prev, { ...msg, isSender }];
      console.log("Updated messages state:", updated);
      return updated;
    });
  } else {
    console.warn("Message does not match current session. Not appended.");
  }

  console.groupEnd();
});

    return () => {
      hub.stop().catch((err) => console.error("SignalR: Stop error", err));
    };
  }, [token, storeId]); // removed selectedSession

  // Select a chat session and join it
  const selectSession = async (session: ChatSessionDto) => {
    selectedSessionRef.current = session;
    setSelectedSession(session);
    setJoined(false); // reset joined flag
    const hub = hubRef.current;
    if (!hub) return;

    // Wait until connection is connected
    if (hub.state !== signalR.HubConnectionState.Connected) {
      try {
        console.log("SignalR: Starting connection before joining session...");
        await hub.start();
        console.log("SignalR: Connection started");
      } catch (err) {
        console.error("SignalR: Connection start error", err);
        return;
      }
    }

    try {
      console.log(
        "SignalR: Invoking JoinSession for",
        session.id,
        "connection state:",
        hub.state
      );
      await hub.invoke("JoinSession", String(session.id));
      console.log("SignalR: JoinSession invoked");
    } catch (err) {
      console.error("SignalR: JoinSession error", err);
    }

    // Fetch initial messages for session
    getMessagesBySession(storeId, String(session.id)).then((res) =>
      setMessages(res.data)
    );
  };

  const sendText = async (receiverId: string, message: string) => {
    const hub = hubRef.current;
    const session = selectedSessionRef.current;

    if (!session) {
      console.error("No session selected!");
      return;
    }
    if (!hub) return;

    // Ensure hub is connected
    if (hub.state !== signalR.HubConnectionState.Connected) {
      try {
        console.log("SignalR: Starting connection before sending message...");
        await hub.start();
        console.log("SignalR: Connection started");
      } catch (err) {
        console.error("SignalR: Connection start error", err);
        return;
      }
    }

    // Ensure the session is joined
    if (!joined) {
      try {
        console.log(
          "SignalR: Joining session before sending message...",
          session.id
        );
        await hub.invoke("JoinSession", String(session.id));
        setJoined(true); // mark as joined
        console.log("SignalR: Session joined");
      } catch (err) {
        console.error("SignalR: JoinSession error", err);
        return;
      }
    }

    // Now safe to send message
    const sessionId = String(session.id);
    console.log("SignalR: Invoking SendMessageToSession", {
      sessionId,
      message,
    });
    try {
      await hub.invoke("SendMessageToSession", sessionId, message);
      console.log("SignalR: SendMessageToSession invoked");
    } catch (err) {
      console.error("SignalR: SendMessageToSession error", err);
    }
  };

  // Send an image message
  const sendImage = (file: File, receiverId: string, sessionId: string) => {
    if (!file) {
      console.error("sendImage: Image file is required");
      return Promise.reject(new Error("Image file is required"));
    }
    if (!receiverId) {
      console.error("sendImage: ReceiverId is required");
      return Promise.reject(new Error("ReceiverId is required"));
    }
    if (!sessionId) {
      console.error("sendImage: SessionId is required");
      return Promise.reject(new Error("SessionId is required"));
    }
    const formData = new FormData();
    formData.append("Image", file);
    formData.append("ReceiverId", receiverId);
    formData.append("SessionId", sessionId);
    console.log("Uploading chat image with:", { file, receiverId, sessionId });
    return uploadChatImage(storeId, formData);
  };

  // Close a chat session
  const closeChatSession = (sessionId: string) =>
    closeSession(storeId, sessionId).then(() => {
      setSessions((sessions) =>
        sessions.map((s) =>
          s.id === +sessionId ? { ...s, isClosed: true } : s
        )
      );
      if (selectedSession?.id === +sessionId) setSelectedSession(null);
    });

  return {
    sessions,
    messages,
    selectedSession,
    selectSession,
    sendText,
    sendImage,
    closeChatSession,
  };
}
