import { usePortfolio, Session } from "@/hooks/use-portfolio";
import { CheckCircle2, Circle, Database, MessageSquare, Plus, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

function formatDate(ts: number): string {
  const d = new Date(ts);
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hour = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${month}/${day} ${hour}:${min}`;
}

export function Sidebar() {
  const { currentStep, sessions, activeSessionId, loadSession, startNewSession, deleteSession } = usePortfolio();

  const isStepPast = (stepIndex: number) => {
    const order = [
      "kb-1-columns", "kb-2-data", "kb-3-saved",
      "chat-4-start", "chat-5-posting", "chat-7-analysis",
      "chat-8-branch", "chat-9-1-qna", "chat-9-2-manuscript", "chat-10-done"
    ];
    const currentIndex = order.indexOf(currentStep);
    return currentIndex > stepIndex;
  };

  const kbSteps = [
    { id: "kb-1-columns", label: "1단계: 컬럼 구성", index: 0 },
    { id: "kb-2-data", label: "2단계: 데이터 입력", index: 1 },
    { id: "kb-3-saved", label: "3단계: 저장 완료", index: 2 },
  ];

  const chatSteps = [
    { id: "chat-5-posting", label: "공고 분석", index: 4 },
    { id: "chat-8-branch", label: "방향 선택", index: 6 },
    { id: "chat-9-2-manuscript", label: "원고 작성", index: 8 },
  ];

  const isInChat = currentStep.startsWith("chat-");

  return (
    <div className="w-64 bg-sidebar h-screen flex flex-col text-sidebar-foreground border-r border-sidebar-border/50 shrink-0">
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border/30">
        <h1 className="text-xl font-bold flex items-center gap-2 text-white">
          <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
            <span className="text-xs text-white">P</span>
          </div>
          PortAI Agent
        </h1>
        <p className="text-xs text-sidebar-foreground/60 mt-2">당신의 24시간 커리어 코치</p>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-4 space-y-8 min-h-0">
        {/* 지식베이스 세팅 */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-sidebar-foreground/80 flex items-center gap-2 uppercase tracking-wider">
            <Database className="w-4 h-4" />
            지식베이스 세팅
          </h2>
          <div className="space-y-3 pl-2">
            {kbSteps.map((step) => {
              const active = currentStep === step.id;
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

        {/* 포트폴리오 생성 */}
        <div className="space-y-4">
          <h2 className="text-sm font-semibold text-sidebar-foreground/80 flex items-center gap-2 uppercase tracking-wider">
            <MessageSquare className="w-4 h-4" />
            포트폴리오 생성
          </h2>

          {/* 현재 세션 진행 단계 */}
          {isInChat && (
            <div className="space-y-3 pl-2">
              {chatSteps.map((step) => {
                const active =
                  currentStep === step.id ||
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
          )}

          {/* 새 공고 분석 시작 버튼 */}
          {isInChat && (
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2 border-sidebar-border/40 text-sidebar-foreground/80 hover:text-white hover:bg-primary/20 hover:border-primary/50 transition-colors"
              onClick={startNewSession}
            >
              <Plus className="w-3.5 h-3.5" />
              새 공고 분석 시작
            </Button>
          )}

          {/* 분석 히스토리 목록 */}
          {sessions.length > 0 && (
            <div className="space-y-1 pl-0">
              <p className="text-xs text-sidebar-foreground/40 uppercase tracking-wider px-1 mb-2 flex items-center gap-1">
                <Clock className="w-3 h-3" /> 분석 히스토리
              </p>
              {sessions.map((session: Session) => {
                const isActive = session.id === activeSessionId && isInChat;
                return (
                  <div
                    key={session.id}
                    className={`group flex items-start gap-2 rounded-md px-2 py-2 cursor-pointer transition-colors ${
                      isActive
                        ? "bg-primary/20 border border-primary/30"
                        : "hover:bg-sidebar-foreground/5"
                    }`}
                    onClick={() => loadSession(session.id)}
                  >
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs font-medium truncate leading-tight ${
                        isActive ? "text-primary" : "text-sidebar-foreground/70"
                      }`}>
                        {session.title}
                      </p>
                      <p className="text-[10px] text-sidebar-foreground/40 mt-0.5">
                        {formatDate(session.createdAt)}
                      </p>
                    </div>
                    <button
                      className="opacity-0 group-hover:opacity-100 shrink-0 mt-0.5 text-sidebar-foreground/30 hover:text-red-400 transition-all"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSession(session.id);
                      }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
