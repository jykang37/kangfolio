import { usePortfolio } from "@/hooks/use-portfolio";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, ArrowRight, Play } from "lucide-react";

export function Step3Saved() {
  const { setCurrentStep } = usePortfolio();

  return (
    <div className="w-full max-w-2xl mx-auto py-16 animate-in fade-in zoom-in-95 duration-500">
      <Card className="border-primary/20 shadow-lg text-center py-8">
        <CardHeader>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircle2 className="w-8 h-8 text-primary" />
          </div>
          <CardTitle className="text-3xl text-foreground">지식베이스 저장 완료</CardTitle>
          <CardDescription className="text-lg mt-4 max-w-md mx-auto">
            성공적으로 경력 데이터가 저장되었습니다. 
            이제 이 데이터를 바탕으로 AI가 채용 공고를 분석하고 최적화된 포트폴리오를 작성해 드립니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <Button variant="outline" size="lg" onClick={() => setCurrentStep("kb-2-data")}>
            데이터 수정하기
          </Button>
          <Button 
            size="lg" 
            className="px-8 font-semibold shadow-md hover-elevate"
            onClick={() => setCurrentStep("chat-5-posting")}
          >
            <Play className="w-4 h-4 mr-2 fill-current" /> 포폴 생성 시작
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
