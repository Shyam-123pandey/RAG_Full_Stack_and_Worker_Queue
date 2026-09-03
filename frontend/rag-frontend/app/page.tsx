"use client";

import { useState, useRef, useEffect } from "react";
import axios from "axios";

interface Message {
  id: string;
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Upload PDF
  const handleUpload = async () => {
    if (!file) {
      setError("Please select a PDF file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      await axios.post("http://127.0.0.1:8000/upload", formData);
      setUploadSuccess(true);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => setUploadSuccess(false), 5000);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Failed to upload PDF. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Ask Question
  const handleAsk = async () => {
    if (!query.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: query,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuery("");

    try {
      setLoading(true);
      setError("");
      const res = await axios.post("http://127.0.0.1:8000/chat", {
        query: query,
      });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: res.data.response,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail || "Error fetching response. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAsk();
    }
  };

  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm">
        {/* Logo Section */}
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-green-500 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">📚</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-gray-900">RAG Chat</h1>
              <p className="text-xs text-gray-500">Smart Q&A</p>
            </div>
          </div>
        </div>

        {/* Upload Section */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
            <div className="mb-4">
              <h3 className="font-semibold text-gray-900 mb-1">Upload Document</h3>
              <p className="text-sm text-gray-600">Add a PDF to get started</p>
            </div>

            {uploadSuccess && (
              <div className="mb-4 p-3 bg-green-100 border border-green-300 rounded-lg animate-slideUp">
                <p className="text-sm text-green-800 font-medium">✓ PDF indexed successfully!</p>
              </div>
            )}

            {error && (
              <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg animate-slideUp">
                <p className="text-sm text-red-800 font-medium">✕ {error}</p>
              </div>
            )}

            <label className="block mb-4 cursor-pointer">
              <div className="relative">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <div className="w-full p-4 border-2 border-dashed border-blue-300 rounded-xl hover:border-blue-400 hover:bg-blue-100/50 transition-all text-center">
                  <p className="text-sm text-gray-700 font-medium">
                    {file ? file.name : "Choose PDF"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Click to select</p>
                </div>
              </div>
            </label>

            <button
              onClick={handleUpload}
              disabled={!file || loading}
              className="w-full bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-lg transition-all shadow-md hover:shadow-lg"
            >
              {loading ? "Uploading..." : "Upload PDF"}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-100 text-center">
          <p className="text-xs text-gray-500">v1.0.0</p>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-1 flex flex-col max-h-screen">
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-8 py-4 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">Chat with Your Documents</h2>
          <p className="text-sm text-gray-500 mt-1">Ask questions about your uploaded PDFs</p>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 bg-gradient-to-br from-slate-200 to-slate-300 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">💬</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No messages yet</h3>
                <p className="text-gray-600">Upload a PDF from the sidebar and start asking questions!</p>
              </div>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex animate-slideUp ${
                  msg.type === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-lg xl:max-w-xl px-5 py-4 rounded-2xl shadow-soft transition-all ${
                    msg.type === "user"
                      ? "bg-gradient-to-r from-cyan-500 to-green-500 text-white rounded-br-none"
                      : "bg-white text-gray-900 border border-gray-200 rounded-bl-none"
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  <p
                    className={`text-xs mt-2 ${
                      msg.type === "user" ? "text-white/70" : "text-gray-500"
                    }`}
                  >
                    {msg.timestamp.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))
          )}

          {loading && (
            <div className="flex justify-start animate-slideUp">
              <div className="bg-white border border-gray-200 px-5 py-4 rounded-2xl rounded-bl-none shadow-soft">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-6 shadow-lg">
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-300 rounded-lg">
              <p className="text-sm text-red-800 font-medium">✕ {error}</p>
            </div>
          )}
          <div className="flex gap-3">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask something about your documents... (Shift + Enter for new line)"
              disabled={loading}
              className="flex-1 p-4 border border-gray-300 rounded-xl focus:border-transparent focus:ring-2 focus:ring-cyan-500 outline-none resize-none max-h-24 disabled:bg-gray-50 disabled:text-gray-500 transition-all shadow-sm"
              rows={3}
            />
            <button
              onClick={handleAsk}
              disabled={!query.trim() || loading}
              className="h-fit px-6 py-4 bg-gradient-to-r from-cyan-500 to-green-500 hover:from-cyan-600 hover:to-green-600 disabled:from-gray-300 disabled:to-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg transform hover:scale-105 active:scale-95"
            >
              <span className="text-xl">➤</span>
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-3">💡 Tip: You can use Shift + Enter to create a new line</p>
        </div>
      </main>
    </div>
  );
}