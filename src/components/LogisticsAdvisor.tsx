import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { InventoryItem, Shipment } from "../types";
import {
  generateLogisticsInsights,
  suggestRestockPlan,
} from "../Services/LogisticsServices";
import { Send, Bot, User, Loader2, FileText } from "lucide-react";

interface AiAdvisorProps {
  inventory: InventoryItem[];
  shipments: Shipment[];
}

interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

type RestockSuggestion = {
  sku?: string;
  suggestedOrder?: number;
  reason?: string;
};

const AiAdvisor: React.FC<AiAdvisorProps> = ({ inventory, shipments }) => {
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello! I am Logistic Advisor. I can help you analyze stock levels, track shipment risks, or generate restocking plans. How can I assist you today?",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messages.length === 0) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!query.trim()) return;

    const userMsg: Message = {
      role: "user",
      content: query,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setQuery("");
    setIsLoading(true);

    try {
      const responseText = await generateLogisticsInsights(
        userMsg.content,
        inventory,
        shipments
      );
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: responseText, timestamp: new Date() },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "I encountered an error connecting to the AI service.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestockGen = async () => {
    const userMsg: Message = {
      role: "user",
      content: "Generate a restocking plan based on current inventory.",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const plan = await suggestRestockPlan(inventory);
      let content =
        "Here is a suggested restocking plan based on current levels:\n\n";
      if (Array.isArray(plan) && plan.length > 0) {
        for (const p of plan as RestockSuggestion[]) {
          content += `• **${p.sku ?? "N/A"}**: Order ${
            p.suggestedOrder ?? 0
          } units. (${p.reason ?? ""})\n`;
        }
      } else {
        content +=
          "Inventory levels look healthy. No immediate restocking required.";
      }
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content, timestamp: new Date() },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Failed to generate plan.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 rounded-lg">
            <Bot className="text-indigo-600" size={24} />
          </div>
          <div>
            <h3 className="font-bold text-slate-800">Logistic Advisor</h3>
            <p className="text-xs text-slate-500">
              Powered by Amoshi 2.5 Flash
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleRestockGen}
          className="text-xs flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-slate-600"
        >
          <FileText size={14} /> Generate Restock Plan
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((msg) => (
          <div
            key={`${msg.timestamp.getTime()}-${msg.role}-${msg.content}`}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`flex max-w-[80%] gap-3 ${
                msg.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === "user" ? "bg-primary" : "bg-indigo-600"
                }`}
              >
                {msg.role === "user" ? (
                  <User size={16} className="text-white" />
                ) : (
                  <Bot size={16} className="text-white" />
                )}
              </div>
              <div
                className={`p-4 rounded-2xl shadow-sm text-sm whitespace-pre-line leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-white rounded-tr-none"
                    : "bg-white text-slate-700 border border-slate-100 rounded-tl-none"
                }`}
              >
                {msg.content}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex max-w-[80%] gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
                <Bot size={16} className="text-white" />
              </div>
              <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                <Loader2 size={16} className="animate-spin text-indigo-600" />
                <span className="text-sm text-slate-500">Thinking...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-slate-100">
        <div className="flex items-center gap-2 relative">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about inventory, shipment status, or risks..."
            className="w-full pl-4 pr-12 py-3 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            disabled={isLoading}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || !query.trim()}
            className="absolute right-2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            aria-label="Send message"
            title="Send message"
          >
            <span className="sr-only">Send message</span>
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiAdvisor;
