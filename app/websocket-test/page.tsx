"use client";

import { useState, useEffect, useRef } from "react";

export default function WebSocketTest() {
    const [messages, setMessages] = useState<string[]>([]);
    const [inputMessage, setInputMessage] = useState("");
    const [connectionStatus, setConnectionStatus] = useState<
        "disconnected" | "connecting" | "connected" | "error"
    >("disconnected");
    const wsRef = useRef<WebSocket | null>(null);

    const connect = () => {
        try {
            setConnectionStatus("connecting");
            // Connect to your WebSocket API
            const ws = new WebSocket("ws://localhost:5015/ws");

            ws.onopen = () => {
                setConnectionStatus("connected");
                addMessage("✅ Connected to WebSocket server");
            };

            ws.onmessage = (event) => {
                addMessage(`📩 Received: ${event.data}`);
            };

            ws.onerror = (error) => {
                setConnectionStatus("error");
                addMessage(`❌ WebSocket error occurred`);
                console.error("WebSocket error:", error);
            };

            ws.onclose = (event) => {
                setConnectionStatus("disconnected");
                addMessage(
                    `🔌 Disconnected: ${event.code} - ${
                        event.reason || "Connection closed"
                    }`
                );
            };

            wsRef.current = ws;
        } catch (error) {
            setConnectionStatus("error");
            addMessage(`❌ Connection failed: ${error}`);
        }
    };

    const disconnect = () => {
        if (wsRef.current) {
            wsRef.current.close();
            wsRef.current = null;
        }
    };

    const sendMessage = () => {
        if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
            wsRef.current.send(inputMessage);
            addMessage(`📤 Sent: ${inputMessage}`);
            setInputMessage("");
        } else {
            addMessage("❌ Cannot send: Not connected");
        }
    };

    const addMessage = (msg: string) => {
        setMessages((prev) => [
            ...prev,
            `[${new Date().toLocaleTimeString()}] ${msg}`,
        ]);
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (wsRef.current) {
                wsRef.current.close();
            }
        };
    }, []);

    const getStatusColor = () => {
        switch (connectionStatus) {
            case "connected":
                return "bg-green-500";
            case "connecting":
                return "bg-yellow-500";
            case "error":
                return "bg-red-500";
            default:
                return "bg-gray-500";
        }
    };

    return (
        <div className="min-h-screen p-8 bg-gray-50">
            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">
                    WebSocket Test Client
                </h1>

                {/* Connection Status */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <div
                                className={`w-3 h-3 rounded-full ${getStatusColor()}`}
                            ></div>
                            <span className="font-semibold">
                                Status: {connectionStatus}
                            </span>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={connect}
                                disabled={
                                    connectionStatus === "connected" ||
                                    connectionStatus === "connecting"
                                }
                                className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300
  disabled:cursor-not-allowed"
                            >
                                Connect
                            </button>
                            <button
                                onClick={disconnect}
                                disabled={connectionStatus === "disconnected"}
                                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 disabled:bg-gray-300
  disabled:cursor-not-allowed"
                            >
                                Disconnect
                            </button>
                        </div>
                    </div>
                    <p className="text-sm text-gray-600">
                        Endpoint: ws://localhost:5015/ws
                    </p>
                </div>

                {/* Send Message */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <h2 className="text-xl font-semibold mb-4">Send Message</h2>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={inputMessage}
                            onChange={(e) => setInputMessage(e.target.value)}
                            onKeyPress={(e) =>
                                e.key === "Enter" && sendMessage()
                            }
                            placeholder="Type a message..."
                            className="flex-1 px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2
  focus:ring-blue-500"
                        />
                        <button
                            onClick={sendMessage}
                            disabled={connectionStatus !== "connected"}
                            className="px-6 py-2 bg-green-500 text-white rounded hover:bg-green-600 disabled:bg-gray-300
  disabled:cursor-not-allowed"
                        >
                            Send
                        </button>
                    </div>
                </div>

                {/* Message Log */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-xl font-semibold mb-4">Message Log</h2>
                    <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm h-96 overflow-y-auto">
                        {messages.length === 0 ? (
                            <p className="text-gray-500">No messages yet...</p>
                        ) : (
                            messages.map((msg, idx) => (
                                <div key={idx} className="mb-1">
                                    {msg}
                                </div>
                            ))
                        )}
                    </div>
                    <button
                        onClick={() => setMessages([])}
                        className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
                    >
                        Clear Log
                    </button>
                </div>
            </div>
        </div>
    );
}
