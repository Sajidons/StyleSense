import { Header } from "@/components/layout/Header";
import { ChatContainer } from "@/components/chat/ChatContainer";

const Index = () => {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1 container max-w-4xl mx-auto">
        <ChatContainer />
      </main>
    </div>
  );
};

export default Index;
