import { Bot, UserCircle } from "lucide-react";
import { clsx } from "clsx";

export type UiMessage = {
  role: "user" | "assistant";
  content: string;
};

export function AssistantMessage({ message }: { message: UiMessage }) {
  const isUser = message.role === "user";

  return (
    <div className={clsx("flex gap-3", isUser && "justify-end")}>
      {!isUser ? (
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-mint text-ink">
          <Bot className="h-4 w-4" />
        </div>
      ) : null}
      <div
        className={clsx(
          "max-w-[82%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6",
          isUser ? "bg-mint text-ink" : "border border-white/10 bg-white/[0.07] text-white/82"
        )}
      >
        {message.content}
      </div>
      {isUser ? (
        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-white/10 text-white/70">
          <UserCircle className="h-4 w-4" />
        </div>
      ) : null}
    </div>
  );
}
