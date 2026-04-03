import { usePortfolio } from "@/hooks/use-portfolio";
import { CheckCircle2, Circle, Database, MessageSquare } from "lucide-react";

export function Sidebar() {
  const { currentStep } = usePortfolio();

  const isStepActive = (steps: string[]) => steps.includes(currentStep);
  const isStepPast = (stepIndex: number) => {
    const order = [
      "kb-1-columns", "kb-2-data", "kb-3-saved",
      "chat-4-start", "chat-5-posting", "chat-7-analysis", 
      "chat-8-branch", "chat-9-1-qna", "chat-9-2-manuscript", "chat-10-done"
    ];
    const currentIndex = order.indexOf(currentStep);
    return currentIndex > stepIndex;
  };

  const steps = [
    {
      id: "kb",
      title: "지식베이스 세팅",
      icon: <Database className="w-4 h-4" />,
      substeps: [
        { id: "kb-1-columns", label: "1단계: 컬럼 구성", index: 0 },
        { id: "kb-2-data", label: "2단계: 데이터 입력", index: 1 },
        { id: "kb-3-saved", label: "3단계: 저장 완료", index: 2 },
      ]
    },
    {
      id: "chat",
      title: "포트폴리오 생성",
      icon: <MessageSquare className="w-4 h-4" />,
      substeps: [
        { id: "chat-5-posting", label: "공고 분석", index: 4 },
        { id: "chat-8-branch", label: "방향 선택", index: 6 },
        { id: "chat-9-2-manuscript", label: "원고 작성", index: 8 },
      ]
    }
  ];

  return (
    <div className="w-64 bg-sidebar h-screen flex flex-col text-sidebar-foreground border-r border-sidebar-border/50 shrink-0">
      <div className="p-6 border-b border-sidebar-border/30">
        <h1 className="text-xl font-bold flex items-center gap-2 text-white">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
            <span className="text-xs text-white">P</span>
          </div>
          PortAI Agent
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-2">당신의 24시간 커리어 코치</p>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8">
        {steps.map((section) => (
          <div key={section.id} className="space-y-4">
            <h2 className="text-sm font-semibold text-sidebar-foreground/80 flex items-center gap-2 uppercase tracking-wider">
              {section.icon}
              {section.title}
            </h2>
            <div className="space-y-3 pl-2">
              {section.substeps.map((step) => {
                const active = currentStep === step.id || 
                  (step.id === "chat-5-posting" && ["chat-4-start", "chat-5-posting", "chat-7-analysis"].includes(currentStep)) ||
                  (step.id === "chat-8-branch" && ["chat-8-branch", "chat-9-1-qna"].includes(currentStep)) ||
                  (step.id === "chat-9-2-manuscript" && ["chat-9-2-manuscript", "chat-10-done"].includes(currentStep));
                
                const past = isStepPast(step.index);

                return (
                  <div 
                    key={step.id} 
                    className={`flex items-center gap-3 text-sm transition-colors ${
                      active ? "text-primary font-medium" : 
                      past ? "text-sidebar-foreground/70" : "text-sidebar-foreground/40"
                    }`}
                  >
                    {past && !active ? (
                      <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                    ) : active ? (
                      <div className="w-4 h-4 rounded-full border-2 border-primary flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                      </div>
                    ) : (
                      <Circle className="w-4 h-4 shrink-0" />
                    )}
                    {step.label}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
