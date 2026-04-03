import { create } from "zustand";
import { persist } from "zustand/middleware";
import { KnowledgeBaseColumn, KnowledgeBaseEntry, ChatMessage } from "@workspace/api-client-react/src/generated/api.schemas";

export type AppStep =
  | "kb-1-columns"
  | "kb-2-data"
  | "kb-3-saved"
  | "chat-4-start"
  | "chat-5-posting"
  | "chat-7-analysis"
  | "chat-8-branch"
  | "chat-9-1-qna"
  | "chat-9-2-manuscript"
  | "chat-10-done";

export interface Session {
  id: string;
  title: string;
  createdAt: number;
  jobPosting: string;
  analysisContent: string;
  manuscriptContent: string;
  messages: ChatMessage[];
  currentStep: AppStep;
}

interface PortfolioState {
  currentStep: AppStep;
  setCurrentStep: (step: AppStep) => void;

  // KB State
  columns: KnowledgeBaseColumn[];
  setColumns: (columns: KnowledgeBaseColumn[]) => void;
  entries: KnowledgeBaseEntry[];
  setEntries: (entries: KnowledgeBaseEntry[]) => void;

  // Chat State
  messages: ChatMessage[];
  setMessages: (messages: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => void;
  addMessage: (message: ChatMessage) => void;

  jobPosting: string | null;
  setJobPosting: (posting: string | null) => void;

  analysisContent: string;
  setAnalysisContent: (content: string | ((prev: string) => string)) => void;

  manuscriptContent: string;
  setManuscriptContent: (content: string | ((prev: string) => string)) => void;

  // Session History
  sessions: Session[];
  activeSessionId: string | null;

  saveCurrentSession: () => void;
  loadSession: (id: string) => void;
  startNewSession: () => void;
  deleteSession: (id: string) => void;

  resetSession: () => void;
}

const DEFAULT_COLUMNS: KnowledgeBaseColumn[] = [
  { id: "c1", name: "회사", visible: true },
  { id: "c2", name: "재직기간", visible: true },
  { id: "c3", name: "작업기간", visible: true },
  { id: "c4", name: "업무구분", visible: true },
  { id: "c5", name: "프로젝트명", visible: true },
  { id: "c6", name: "요구사항/문제점", visible: true },
  { id: "c7", name: "기획과정", visible: true },
  { id: "c8", name: "결과물", visible: true },
  { id: "c9", name: "결과평가", visible: true },
  { id: "c10", name: "기여도", visible: true },
  { id: "c11", name: "포트폴리오 활용 포인트", visible: true },
  { id: "c12", name: "비고", visible: true },
];

function makeSessionTitle(jobPosting: string): string {
  const clean = jobPosting.replace(/\s+/g, " ").trim();
  return clean.length > 40 ? clean.slice(0, 40) + "…" : clean || "공고 분석";
}

function makeSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const usePortfolio = create<PortfolioState>()(
  persist(
    (set, get) => ({
      currentStep: "kb-1-columns",
      setCurrentStep: (step) => set({ currentStep: step }),

      columns: DEFAULT_COLUMNS,
      setColumns: (columns) => set({ columns }),

      entries: [],
      setEntries: (entries) => set({ entries }),

      messages: [],
      setMessages: (messages) =>
        set((state) => ({
          messages: typeof messages === "function" ? messages(state.messages) : messages,
        })),
      addMessage: (message) =>
        set((state) => ({ messages: [...state.messages, message] })),

      jobPosting: null,
      setJobPosting: (jobPosting) => set({ jobPosting }),

      analysisContent: "",
      setAnalysisContent: (content) =>
        set((state) => ({
          analysisContent: typeof content === "function" ? content(state.analysisContent) : content,
        })),

      manuscriptContent: "",
      setManuscriptContent: (content) =>
        set((state) => ({
          manuscriptContent: typeof content === "function" ? content(state.manuscriptContent) : content,
        })),

      sessions: [],
      activeSessionId: null,

      saveCurrentSession: () => {
        const state = get();
        if (!state.jobPosting) return;

        const existing = state.activeSessionId
          ? state.sessions.find((s) => s.id === state.activeSessionId)
          : null;

        const session: Session = {
          id: existing?.id ?? makeSessionId(),
          title: makeSessionTitle(state.jobPosting),
          createdAt: existing?.createdAt ?? Date.now(),
          jobPosting: state.jobPosting,
          analysisContent: state.analysisContent,
          manuscriptContent: state.manuscriptContent,
          messages: state.messages,
          currentStep: state.currentStep,
        };

        const sessions = existing
          ? state.sessions.map((s) => (s.id === session.id ? session : s))
          : [session, ...state.sessions];

        set({ sessions, activeSessionId: session.id });
      },

      loadSession: (id) => {
        const state = get();
        const session = state.sessions.find((s) => s.id === id);
        if (!session) return;
        set({
          activeSessionId: id,
          jobPosting: session.jobPosting,
          analysisContent: session.analysisContent,
          manuscriptContent: session.manuscriptContent,
          messages: session.messages,
          currentStep: session.currentStep,
        });
      },

      startNewSession: () => {
        get().saveCurrentSession();
        set({
          activeSessionId: null,
          jobPosting: null,
          analysisContent: "",
          manuscriptContent: "",
          messages: [],
          currentStep: "chat-5-posting",
        });
      },

      deleteSession: (id) => {
        const state = get();
        const sessions = state.sessions.filter((s) => s.id !== id);
        const activeSessionId = state.activeSessionId === id ? null : state.activeSessionId;
        set({ sessions, activeSessionId });
      },

      resetSession: () =>
        set({
          currentStep: "kb-1-columns",
          columns: DEFAULT_COLUMNS,
          entries: [],
          messages: [],
          jobPosting: null,
          analysisContent: "",
          manuscriptContent: "",
          activeSessionId: null,
        }),
    }),
    {
      name: "portfolio-agent-storage",
      partialize: (state) => ({
        columns: state.columns,
        entries: state.entries,
        sessions: state.sessions,
      }),
    }
  )
);
