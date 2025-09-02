import React, { useState, useEffect } from "react";
import { useAdminChat } from "../hooks/use-admin-chat";
import { useAuth } from "../contexts/AuthContext";
import { useTranslation } from "react-i18next";

const getToken = () => localStorage.getItem("auth_token") || "";

const AdminChatPage: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const token = getToken();
  // TODO: Replace with actual storeId logic if available in user or context
  const storeId = "1";
  const currentUserId = user?.id;
  const {
    sessions,
    messages,
    selectedSession,
    selectSession,
    sendText,
    sendImage,
    closeChatSession,
  } = useAdminChat(token, storeId, currentUserId);

  const [input, setInput] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const sendMessage = (receiverId: string, message: string) => {
    console.log("Sending:", message, "to", receiverId);
    sendText(receiverId, message);
  };

  useEffect(() => {
    if (!selectedSession) return;
    const handleReceiveMessage = (msg: any) => {
      console.log("Received message:", msg);
      // Here you would typically update the state to add the new message to the chat
    };

    // Assuming you have a way to subscribe to messages, like a SignalR hub
    const unsubscribe = () => {
      // hubRef.current?.on('ReceivePrivateMessage', handleReceiveMessage);
    };

    unsubscribe();
    return () => {
      // hubRef.current?.off('ReceivePrivateMessage', handleReceiveMessage);
    };
  }, [selectedSession]);

  return (
    <div className="flex h-full bg-background">
      {/* Sessions List */}
      <div className="w-80 border-r border-border bg-card overflow-y-auto">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-semibold text-foreground">
            {t("Sessions")}
          </h2>
        </div>
        <div className="p-4 space-y-2">
          {sessions.map((session) => (
            <div
              key={session.id}
              className={`p-4 cursor-pointer rounded-lg transition-all duration-200 border hover-lift ${
                selectedSession?.id === session.id
                  ? "bg-primary/10 border-primary shadow-md"
                  : "bg-card border-border hover:bg-muted/50 hover:border-primary/20"
              }`}
              onClick={() => selectSession(session)}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="font-medium text-foreground">
                  {session.customer.firstName} {session.customer.lastName}
                </div>
                {session.isClosed && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-destructive/10 text-destructive">
                    {t("Closed")}
                  </span>
                )}
              </div>
              
              <div className="space-y-1">
                <div className="text-sm text-muted-foreground font-medium">
                  {session.issueType}
                </div>
                {(session.lastMessage?.message || session.lastMessage?.imageUrl) && (
                  <div className="text-xs text-muted-foreground">
                    {session.lastMessage?.message ? 
                      session.lastMessage.message.substring(0, 50) + "..." : 
                      t("Media")}
                  </div>
                )}
                <div className="text-xs text-muted-foreground">
                  {session.createdAtDate} {session.createdAtTime}
                </div>
                {session.order && (
                  <div className="text-xs text-primary font-medium">
                    {t("Order")}: {session.order.id}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chat Window */}
      <div className="flex-1 flex flex-col bg-card">
        {selectedSession ? (
          <>
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/30">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-primary font-semibold text-sm">
                    {selectedSession.customer.firstName?.charAt(0)}
                    {selectedSession.customer.lastName?.charAt(0)}
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-foreground">
                    {selectedSession.customer.firstName} {selectedSession.customer.lastName}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {selectedSession.issueType}
                    {selectedSession.order && (
                      <span className="ml-2 text-primary">
                        {t("Order")}: {selectedSession.order.id}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                className="modern-button-destructive text-sm disabled:opacity-50"
                onClick={() => closeChatSession(String(selectedSession.id))}
                disabled={selectedSession.isClosed}
              >
                {t("Close Session")}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 bg-muted/20 space-y-4">
              {messages.map((msg, idx) => {
                const isSender = msg.isSender || msg.isBotMessage;

                return (
                  <div
                    key={idx}
                    className={`flex ${isSender ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`flex items-end space-x-2 max-w-xs lg:max-w-md ${isSender ? "flex-row-reverse space-x-reverse" : ""}`}>
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                        isSender ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                      }`}>
                        {isSender ? "A" : selectedSession?.customer.firstName?.charAt(0) || "U"}
                      </div>

                      {/* Message bubble */}
                      <div className="flex flex-col space-y-1">
                        <div
                          className={`px-4 py-3 rounded-2xl shadow-sm ${
                            isSender
                              ? "bg-primary text-primary-foreground rounded-br-md"
                              : "bg-card text-card-foreground border border-border rounded-bl-md"
                          }`}
                        >
                          {msg.message && (
                            <p className="text-sm leading-relaxed">{msg.message}</p>
                          )}
                          {msg.imageUrl && (
                            <img
                              src={msg.imageUrl}
                              alt="chat attachment"
                              className="max-w-full max-h-40 mt-2 rounded-lg border border-border"
                            />
                          )}
                        </div>
                        
                        {/* Timestamp */}
                        <div className={`text-xs text-muted-foreground px-1 ${isSender ? "text-right" : "text-left"}`}>
                          {msg.timestamp}
                        </div>
                      </div>

                      {/* Bot indicator */}
                      {isSender && msg.isBotMessage && (
                        <div
                          className="w-4 h-4 rounded-full bg-accent text-accent-foreground flex items-center justify-center"
                          title="Bot Message"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-3 w-3"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                          >
                            <path d="M10 2a2 2 0 012 2v1h2a2 2 0 012 2v2a7 7 0 11-14 0V7a2 2 0 012-2h2V4a2 2 0 012-2zm-3 7a1 1 0 100 2 1 1 0 000-2zm6 0a1 1 0 100 2 1 1 0 000-2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-6 border-t border-border bg-card">
              <form
                className="flex items-end space-x-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (input.trim()) {
                    sendMessage(selectedSession.customer.id, input);
                    setInput("");
                  }
                  if (file) {
                    sendImage(
                      file,
                      selectedSession.customer.id,
                      String(selectedSession.id)
                    );
                    setFile(null);
                  }
                }}
              >
                <div className="flex-1 relative">
                  <input
                    className="w-full px-4 py-3 border border-input rounded-2xl bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={t("Type a message")}
                    disabled={selectedSession.isClosed}
                  />
                  {file && (
                    <div className="absolute -top-12 left-4 bg-card border border-border rounded-lg p-2 shadow-lg">
                      <div className="flex items-center space-x-2 text-sm text-foreground">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"/>
                        </svg>
                        <span>{file.name}</span>
                        <button
                          type="button"
                          onClick={() => setFile(null)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  disabled={selectedSession.isClosed}
                  className="hidden"
                  id="chat-image-upload"
                />
                <label
                  htmlFor="chat-image-upload"
                  className="cursor-pointer p-3 rounded-full bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  title={t("Attach Image")}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>
                  </svg>
                </label>
                
                <button
                  type="submit"
                  className="modern-button-primary px-6 py-3 rounded-2xl disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={selectedSession.isClosed || (!input.trim() && !file)}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                  </svg>
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/>
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              {t("No Session Selected")}
            </h3>
            <p className="text-center text-muted-foreground">
              {t("Select a session to start chatting.")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminChatPage;
