"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import type { UIMessage } from "ai";
import { useRef, useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Send, Square, ChevronDown } from "lucide-react";

interface ChatClientProps {
  characterId: string;
  characterName: string;
  avatarUrl: string;
  firstMessage: string;
}

export function ChatClient({
  characterId,
  characterName,
  avatarUrl,
  firstMessage,
}: ChatClientProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  // 构建初始消息（角色开场白）
  const initialMessages: UIMessage[] = firstMessage
    ? [
        {
          id: "first-mes",
          role: "assistant" as const,
          parts: [{ type: "text" as const, text: firstMessage }],
        },
      ]
    : [];

  const { messages, sendMessage, stop, status } = useChat({
    transport: new DefaultChatTransport({
      api: "/api/chat",
      body: { characterId },
    }),
    messages: initialMessages,
  });

  const isStreaming = status === "streaming" || status === "submitted";

  // 自动滚动到底部
  const scrollToBottom = useCallback(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // 监听滚动位置
  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    setShowScrollBtn(scrollHeight - scrollTop - clientHeight > 100);
  }, []);

  // 发送消息
  const handleSend = useCallback(() => {
    const text = textareaRef.current?.value.trim();
    if (!text || isStreaming) return;

    sendMessage({ text });

    if (textareaRef.current) {
      textareaRef.current.value = "";
      textareaRef.current.style.height = "auto";
    }
  }, [isStreaming, sendMessage]);

  // 键盘事件
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend],
  );

  // 自适应高度
  const handleInput = useCallback(() => {
    if (!textareaRef.current) return;
    textareaRef.current.style.height = "auto";
    textareaRef.current.style.height =
      Math.min(textareaRef.current.scrollHeight, 150) + "px";
  }, []);

  return (
    <div className="flex h-screen flex-col">
      {/* 顶部导航 */}
      <header className="flex shrink-0 items-center gap-3 border-b border-border bg-card px-4 py-3">
        <Link
          href="/"
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="relative h-9 w-9 overflow-hidden rounded-full ring-1 ring-primary/30">
          <Image
            src={avatarUrl}
            alt={characterName}
            fill
            className="object-cover"
            sizes="36px"
          />
        </div>
        <h1 className="text-lg font-semibold">{characterName}</h1>
      </header>

      {/* 消息区域 */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto px-4 py-4"
      >
        <div className="mx-auto max-w-3xl space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
              <div className="relative h-20 w-20 overflow-hidden rounded-full ring-2 ring-primary/30 shadow-[0_0_20px_rgba(200,150,50,0.1)]">
                <Image
                  src={avatarUrl}
                  alt={characterName}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
              </div>
              <p className="text-muted-foreground">
                开始和 <span className="text-primary">{characterName}</span> 对话吧
              </p>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex gap-3 ${
                message.role === "user" ? "flex-row-reverse" : "flex-row"
              }`}
            >
              {/* 头像 */}
              {message.role === "assistant" && (
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-primary/20">
                  <Image
                    src={avatarUrl}
                    alt={characterName}
                    fill
                    className="object-cover"
                    sizes="36px"
                  />
                </div>
              )}

              {/* 消息气泡 */}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-card border border-border"
                }`}
              >
                {message.parts.map((part, i) => {
                  if (part.type === "text") {
                    return (
                      <div
                        key={i}
                        className="whitespace-pre-wrap break-words text-sm leading-relaxed prose prose-invert max-w-none prose-p:my-1 prose-headings:my-2"
                        dangerouslySetInnerHTML={{
                          __html: simpleMarkdown(part.text),
                        }}
                      />
                    );
                  }
                  if (part.type === "reasoning") {
                    return (
                      <details key={i} className="text-xs text-muted-foreground mt-1">
                        <summary className="cursor-pointer">思考过程</summary>
                        <p className="mt-1 whitespace-pre-wrap">{part.text}</p>
                      </details>
                    );
                  }
                  return null;
                })}
              </div>
            </div>
          ))}

          {/* 流式加载指示器 */}
          {isStreaming &&
            messages.length > 0 &&
            messages[messages.length - 1].role === "user" && (
              <div className="flex gap-3">
                <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full ring-1 ring-primary/20">
                  <Image
                    src={avatarUrl}
                    alt={characterName}
                    fill
                    className="object-cover"
                    sizes="36px"
                  />
                </div>
                <div className="rounded-2xl bg-card border border-border px-4 py-3">
                  <div className="flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:0ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:150ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:300ms]" />
                  </div>
                </div>
              </div>
            )}
        </div>
      </div>

      {/* 滚动到底部按钮 */}
      {showScrollBtn && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2">
          <button
            onClick={scrollToBottom}
            className="rounded-full border border-border bg-card p-2 shadow-lg transition-colors hover:bg-accent"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 输入区域 */}
      <div className="shrink-0 border-t border-border bg-card px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-end gap-2">
          <textarea
            ref={textareaRef}
            onKeyDown={handleKeyDown}
            onInput={handleInput}
            placeholder="输入消息..."
            rows={1}
            className="flex-1 resize-none rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/30"
          />
          {isStreaming ? (
            <button
              onClick={stop}
              className="shrink-0 rounded-xl bg-destructive p-2.5 text-white transition-colors hover:bg-destructive/80"
            >
              <Square className="h-5 w-5" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              className="shrink-0 rounded-xl bg-primary p-2.5 text-primary-foreground transition-colors hover:bg-primary/80"
            >
              <Send className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 简单 Markdown 渲染（加粗、斜体、代码、换行）
 * Phase 2 可以换成 react-markdown
 */
function simpleMarkdown(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, '<code class="rounded bg-secondary px-1 py-0.5 text-xs">$1</code>')
    .replace(/\n/g, "<br/>");
}
