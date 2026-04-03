import { usePortfolio } from "@/hooks/use-portfolio";
import { Sidebar } from "@/components/layout/sidebar";
import { Step1Columns } from "@/components/knowledge-base/step-1-columns";
import { Step2Data } from "@/components/knowledge-base/step-2-data";
import { Step3Saved } from "@/components/knowledge-base/step-3-saved";
import { ChatInterface } from "@/components/chat/chat-interface";

export default function Home() {
  const { currentStep } = usePortfolio();

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden">
      <Sidebar />
      <main className="flex-1 h-full overflow-y-auto p-4 md:p-8 relative">
        {currentStep === "kb-1-columns" && <Step1Columns />}
        {currentStep === "kb-2-data" && <Step2Data />}
        {currentStep === "kb-3-saved" && <Step3Saved />}
        {currentStep.startsWith("chat-") && <ChatInterface />}
      </main>
    </div>
  );
}
