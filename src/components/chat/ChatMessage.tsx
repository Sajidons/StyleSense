import { cn } from "@/lib/utils";
import { User, Sparkles } from "lucide-react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  image?: string;
}

export const ChatMessage = ({ role, content, image }: ChatMessageProps) => {
  const isUser = role === "user";

  // Parse fashion attributes from AI response
  const parseAttributes = (text: string) => {
    const attributes: { label: string; value: string; color: string }[] = [];
    
    const intentMatch = text.match(/\*\*Intent\*\*[:\s]*([^\n*]+)/i);
    const styleMatch = text.match(/\*\*Style\*\*[:\s]*([^\n*]+)/i);
    const contextMatch = text.match(/\*\*Context\*\*[:\s]*([^\n*]+)/i);
    const colorMatch = text.match(/\*\*Color\*\*[:\s]*([^\n*]+)/i);

    if (intentMatch) attributes.push({ label: "Intent", value: intentMatch[1].trim(), color: "bg-primary/10 text-primary" });
    if (styleMatch) attributes.push({ label: "Style", value: styleMatch[1].trim(), color: "bg-accent text-accent-foreground" });
    if (contextMatch) attributes.push({ label: "Context", value: contextMatch[1].trim(), color: "bg-secondary/20 text-secondary-foreground" });
    if (colorMatch) attributes.push({ label: "Color", value: colorMatch[1].trim(), color: "bg-muted text-muted-foreground" });

    return attributes;
  };

  const attributes = !isUser ? parseAttributes(content) : [];

  // Format the content with markdown-like styling and Amazon links
  const formatContent = (text: string) => {
    return text
      // Convert markdown links [text](url) to clickable anchor tags
      .replace(/\[([^\]]+)\]\((https:\/\/www\.amazon\.com[^)]+)\)/g, 
        '<a href="$2" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-primary hover:text-primary/80 underline underline-offset-2 font-medium transition-colors">$1 →</a>')
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-foreground">$1</strong>')
      .replace(/\n/g, '<br />');
  };

  return (
    <div
      className={cn(
        "flex gap-3 animate-fade-in",
        isUser ? "flex-row-reverse" : "flex-row"
      )}
    >
      <div
        className={cn(
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full shadow-sm",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-gradient-to-br from-primary to-accent-foreground text-primary-foreground"
        )}
      >
        {isUser ? <User className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
      </div>

      <div
        className={cn(
          "flex max-w-[80%] flex-col gap-2 rounded-2xl px-4 py-3 shadow-md transition-all duration-300",
          isUser
            ? "bg-primary text-primary-foreground rounded-br-md"
            : "bg-card text-card-foreground rounded-bl-md border border-border/50"
        )}
      >
        {image && (
          <div className="mb-2 overflow-hidden rounded-xl">
            <img
              src={image}
              alt="Uploaded fashion"
              className="max-h-64 w-auto object-cover rounded-xl"
            />
          </div>
        )}

        {attributes.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-3 pb-3 border-b border-border/30">
            {attributes.map((attr, idx) => (
              <span
                key={idx}
                className={cn(
                  "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 hover:scale-105",
                  attr.color
                )}
              >
                <span className="opacity-70">{attr.label}:</span>
                <span>{attr.value}</span>
              </span>
            ))}
          </div>
        )}

        <div
          className="text-sm leading-relaxed"
          dangerouslySetInnerHTML={{ __html: formatContent(content) }}
        />
      </div>
    </div>
  );
};
