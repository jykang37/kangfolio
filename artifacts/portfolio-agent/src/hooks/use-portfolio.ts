import { create } from "zustand";
import { KnowledgeBase, KnowledgeBaseColumn, KnowledgeBaseEntry, ChatMessage } from "@workspace/api-client-react/src/generated/api.schemas";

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
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;

  jobPosting: string | null;
  setJobPosting: (posting: string | null) => void;

  analysisContent: string;
  setAnalysisContent: (content: string) => void;

  manuscriptContent: string;
  setManuscriptContent: (content: string) => void;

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

export const usePortfolio = create<PortfolioState>((set) => ({
  currentStep: "kb-1-columns",
  setCurrentStep: (step) => set({ currentStep: step }),

  columns: DEFAULT_COLUMNS,
  setColumns: (columns) => set({ columns }),

  entries: [],
  setEntries: (entries) => set({ entries }),

  messages: [],
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),

  jobPosting: null,
  setJobPosting: (jobPosting) => set({ jobPosting }),

  analysisContent: "",
  setAnalysisContent: (analysisContent) => set({ analysisContent }),

  manuscriptContent: "",
  setManuscriptContent: (manuscriptContent) => set({ manuscriptContent }),

  resetSession: () =>
    set({
      currentStep: "kb-1-columns",
      columns: DEFAULT_COLUMNS,
      entries: [],
      messages: [],
      jobPosting: null,
      analysisContent: "",
      manuscriptContent: "",
    }),
}));
