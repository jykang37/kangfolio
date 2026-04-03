import { useState, useRef, useEffect } from "react";
import { usePortfolio } from "@/hooks/use-portfolio";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Send, Bot, User, Sparkles, Download, Copy, FileText, ArrowRight, RefreshCw } from "lucide-react";
import { ChatMessage } from "@workspace/api-client-react/src/generated/api.schemas";
import { useToast } from "@/hooks/use-toast";

export function ChatInterface() {
  const { 
    currentStep, setCurrentStep, 
    messages, addMessage, setMessages,
    jobPosting, setJobPosting,
    analysisContent, setAnalysisContent,
    manuscriptContent, setManuscriptContent,
    columns, entries
  } = usePortfolio();
  
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, analysisContent, manuscriptContent, currentStep]);

  useEffect(() => {
    if (currentStep === "chat-5-posting" && messages.length === 0) {
      addMessage({ role: "assistant", content: "지원하려는 채용 공고 내용 또는 URL을 입력해주세요. (텍스트를 직접 붙여넣는 것이 가장 정확합니다.)" });
    }
  }, [currentStep, messages.length, addMessage]);

  const handleSend = async () => {
    if (!input.trim() || isStreaming) return;
    
    const userText = input.trim();
    setInput("");
    
    // 5-6단계: 공고 입력
    if (currentStep === "chat-5-posting") {
      addMessage({ role: "user", content: userText });
      setJobPosting(userText);
      setCurrentStep("chat-7-analysis");
      await startAnalysis(userText);
      return;
    }

    // 9-1단계 또는 10단계: 일반 채팅
    if (currentStep === "chat-9-1-qna" || currentStep === "chat-10-done") {
      const newMessage: ChatMessage = { role: "user", content: userText };
      addMessage(newMessage);
      await startChat([...messages, newMessage]);
      return;
    }
  };

  const startAnalysis = async (posting: string) => {
    setIsStreaming(true);
    setAnalysisContent("");
    
    try {
      const response = await fetch('/api/portfolio/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          jobPosting: posting, 
          knowledgeBase: { columns, entries } 
        })
      });

      if (!response.body) throw new Error("No response body");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const text = decoder.decode(value);
        const lines = text.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) break;
              if (data.content) {
                setAnalysisContent(prev => prev + data.content);
              }
            } catch (e) {
              console.error("Parse error", e);
            }
          }
        }
      }
      
      setCurrentStep("chat-8-branch");
    } catch (error) {
      console.error(error);
      toast({ title: "분석 실패", description: "분석 중 오류가 발생했습니다.", variant: "destructive" });
      setCurrentStep("chat-5-posting");
    } finally {
      setIsStreaming(false);
    }
  };

  const startChat = async (history: ChatMessage[]) => {
    setIsStreaming(true);
    const assistantMessageIndex = history.length;
    addMessage({ role: "assistant", content: "" });
    
    try {
      const response = await fetch('/api/portfolio/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: history,
          jobPosting,
          analysisContext: analysisContent,
          knowledgeBase: { columns, entries } 
        })
      });

      if (!response.body) throw new Error("No response body");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedContent = "";
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const text = decoder.decode(value);
        const lines = text.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) break;
              if (data.content) {
                streamedContent += data.content;
                setMessages((prev) => {
                  const newMessages = [...prev];
                  newMessages[assistantMessageIndex] = { role: "assistant", content: streamedContent };
                  return newMessages;
                });
              }
            } catch (e) {
              // ignore
            }
          }
        }
      }
    } catch (error) {
      console.error(error);
      toast({ title: "요청 실패", description: "채팅 중 오류가 발생했습니다.", variant: "destructive" });
    } finally {
      setIsStreaming(false);
    }
  };

  const startManuscript = async () => {
    setCurrentStep("chat-9-2-manuscript");
    setIsStreaming(true);
    setManuscriptContent("");
    
    try {
      const response = await fetch('/api/portfolio/manuscript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          jobPosting: jobPosting || "", 
          knowledgeBase: { columns, entries },
          analysisContext: analysisContent,
          selectedCareers: entries.map(e => e.id)
        })
      });

      if (!response.body) throw new Error("No response body");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const text = decoder.decode(value);
        const lines = text.split('\n');
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.done) break;
              if (data.content) {
                setManuscriptContent(prev => prev + data.content);
              }
            } catch (e) {
              // ignore
            }
          }
        }
      }
      
      setCurrentStep("chat-10-done");
    } catch (error) {
      console.error(error);
      toast({ title: "작성 실패", description: "원고 작성 중 오류가 발생했습니다.", variant: "destructive" });
      setCurrentStep("chat-8-branch");
    } finally {
      setIsStreaming(false);
    }
  };

  const handleCopyToClipboard = () => {
    navigator.clipboard.writeText(manuscriptContent);
    toast({ title: "복사 완료", description: "클립보드에 복사되었습니다." });
  };

  const handleSaveToWord = () => {
    const blob = new Blob([manuscriptContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); 
    a.href = url; 
    a.download = 'portfolio.doc';
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "다운로드 시작", description: "워드 파일 다운로드가 시작되었습니다." });
  };

  const handleSaveToSheets = () => {
    navigator.clipboard.writeText(manuscriptContent.replace(/\n/g, '\t\n'));
    toast({ title: "스프레드시트용 복사", description: "구글 시트에 붙여넣기(Ctrl+V) 하세요." });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-2rem)] w-full max-w-4xl mx-auto border rounded-xl overflow-hidden bg-card shadow-sm animate-in fade-in duration-300">
      <div className="flex items-center gap-2 p-4 border-b bg-secondary/30">
        <Sparkles className="w-5 h-5 text-primary" />
        <h2 className="font-semibold">AI 커리어 컨설턴트</h2>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-6"
      >
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-4 ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            {msg.role === "assistant" && (
              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5 text-primary" />
              </div>
            )}
            <div className={`p-4 rounded-2xl max-w-[80%] ${
              msg.role === "user" 
                ? "bg-primary text-primary-foreground rounded-tr-sm" 
                : "bg-muted rounded-tl-sm prose prose-sm dark:prose-invert max-w-none"
            }`}>
              {msg.content}
            </div>
            {msg.role === "user" && (
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center shrink-0">
                <User className="w-5 h-5 text-secondary-foreground" />
              </div>
            )}
          </div>
        ))}

        {(currentStep === "chat-7-analysis" || analysisContent) && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 space-y-4">
              <div className="p-4 rounded-2xl rounded-tl-sm bg-muted border border-border">
                <h3 className="font-semibold flex items-center gap-2 mb-4 text-primary">
                  <Sparkles className="w-4 h-4" /> JD 심층 분석 결과
                </h3>
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap">
                  {analysisContent}
                  {currentStep === "chat-7-analysis" && isStreaming && (
                    <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === "chat-8-branch" && (
          <div className="flex justify-center gap-4 py-4 animate-in fade-in slide-in-from-bottom-4">
            <Button 
              variant="outline" 
              size="lg" 
              className="gap-2"
              onClick={() => setCurrentStep("chat-9-1-qna")}
            >
              <Bot className="w-4 h-4" /> AI에게 추가 질문하기
            </Button>
            <Button 
              size="lg" 
              className="gap-2 shadow-md hover-elevate"
              onClick={startManuscript}
            >
              <FileText className="w-4 h-4" /> 포트폴리오 원고 작성하기
            </Button>
          </div>
        )}

        {(currentStep === "chat-9-2-manuscript" || manuscriptContent) && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-2">
              <Bot className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 space-y-4">
              <div className="p-6 rounded-2xl rounded-tl-sm bg-card border-2 border-primary/20 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-blue-400 to-primary" />
                <h3 className="font-semibold text-lg flex items-center gap-2 mb-6">
                  <FileText className="w-5 h-5 text-primary" /> 최적화된 포트폴리오 원고
                </h3>
                <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap font-serif">
                  {manuscriptContent}
                  {currentStep === "chat-9-2-manuscript" && isStreaming && (
                    <span className="inline-block w-2 h-4 bg-primary animate-pulse ml-1" />
                  )}
                </div>
              </div>
              
              {!isStreaming && (
                <div className="flex flex-wrap gap-3 py-2 animate-in fade-in">
                  <Button variant="secondary" onClick={handleCopyToClipboard}>
                    📋 복사하기
                  </Button>
                  <Button variant="secondary" onClick={handleSaveToWord}>
                    📝 워드로 저장
                  </Button>
                  <Button variant="secondary" onClick={handleSaveToSheets}>
                    📊 구글 시트로 복사
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {["chat-5-posting", "chat-9-1-qna", "chat-10-done"].includes(currentStep) && (
        <div className="p-4 bg-background border-t">
          <div className="flex gap-2 max-w-4xl mx-auto relative">
            <Textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={currentStep === "chat-5-posting" ? "채용 공고를 입력하세요..." : "질문을 입력하세요..."}
              className="min-h-[60px] resize-none pr-14 border-input focus-visible:ring-primary shadow-sm"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              disabled={isStreaming}
            />
            <Button 
              size="icon" 
              className="absolute right-2 bottom-2 h-10 w-10 rounded-full shadow-sm" 
              onClick={handleSend}
              disabled={!input.trim() || isStreaming}
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          {currentStep === "chat-10-done" && (
            <div className="flex justify-center mt-4">
              <Button variant="ghost" size="sm" onClick={() => startAnalysis(jobPosting || "")}>
                <RefreshCw className="w-4 h-4 mr-2" /> 분석 다시 실행하기
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
