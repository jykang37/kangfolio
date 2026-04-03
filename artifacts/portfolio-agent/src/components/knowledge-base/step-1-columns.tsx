import { useState } from "react";
import { usePortfolio } from "@/hooks/use-portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { GripVertical, Plus, Trash2 } from "lucide-react";

export function Step1Columns() {
  const { columns, setColumns, setCurrentStep } = usePortfolio();
  const [newColName, setNewColName] = useState("");

  const handleToggleCol = (id: string) => {
    setColumns(columns.map(col => col.id === id ? { ...col, visible: !col.visible } : col));
  };

  const handleAddCol = () => {
    if (!newColName.trim()) return;
    const newCol = {
      id: `c_${Date.now()}`,
      name: newColName.trim(),
      visible: true,
    };
    setColumns([...columns, newCol]);
    setNewColName("");
  };

  const handleDeleteCol = (id: string) => {
    setColumns(columns.filter(col => col.id !== id));
  };

  return (
    <div className="w-full max-w-3xl mx-auto py-8 animate-in fade-in zoom-in-95 duration-300">
      <Card className="border-border/50 shadow-md">
        <CardHeader>
          <CardTitle className="text-2xl text-sidebar-primary">1단계: 경력 데이터 구조 설정</CardTitle>
          <CardDescription className="text-base">
            포트폴리오에 활용할 경력 기술서 항목을 설정합니다. 필요한 항목을 체크하거나 새로 추가하세요.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            {columns.map((col, index) => (
              <div 
                key={col.id} 
                className={`flex items-center justify-between p-3 rounded-md border transition-colors ${
                  col.visible ? 'bg-secondary/30 border-primary/20' : 'bg-background border-border/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="text-muted-foreground w-4 h-4 cursor-grab" />
                  <Checkbox 
                    checked={col.visible} 
                    onCheckedChange={() => handleToggleCol(col.id)} 
                    id={`col-${col.id}`}
                  />
                  <label 
                    htmlFor={`col-${col.id}`}
                    className={`text-sm font-medium cursor-pointer ${!col.visible && 'text-muted-foreground'}`}
                  >
                    {col.name}
                  </label>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="text-muted-foreground hover:text-destructive h-8 w-8"
                  onClick={() => handleDeleteCol(col.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-4">
            <Input 
              placeholder="새로운 항목 추가 (예: 사용 기술, 링크)" 
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCol()}
            />
            <Button variant="secondary" onClick={handleAddCol}>
              <Plus className="w-4 h-4 mr-2" /> 추가
            </Button>
          </div>

          <div className="flex justify-end pt-8">
            <Button 
              size="lg" 
              className="px-8 shadow-sm hover-elevate"
              onClick={() => setCurrentStep("kb-2-data")}
              disabled={columns.filter(c => c.visible).length === 0}
            >
              다음 단계: 데이터 입력
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
