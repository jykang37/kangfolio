import { useState } from "react";
import { usePortfolio } from "@/hooks/use-portfolio";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Trash2, ArrowLeft, Save } from "lucide-react";

export function Step2Data() {
  const { columns, entries, setEntries, setCurrentStep } = usePortfolio();
  
  const visibleColumns = columns.filter(col => col.visible);

  const handleAddRow = () => {
    const newEntry = {
      id: `row_${Date.now()}`,
      data: visibleColumns.reduce((acc, col) => ({ ...acc, [col.id]: "" }), {})
    };
    setEntries([...entries, newEntry]);
  };

  const handleDeleteRow = (id: string) => {
    setEntries(entries.filter(entry => entry.id !== id));
  };

  const handleCellChange = (rowId: string, colId: string, value: string) => {
    setEntries(entries.map(entry => 
      entry.id === rowId 
        ? { ...entry, data: { ...entry.data, [colId]: value } }
        : entry
    ));
  };

  const handleSave = () => {
    setCurrentStep("kb-3-saved");
  };

  return (
    <div className="w-full max-w-6xl mx-auto py-8 animate-in fade-in zoom-in-95 duration-300">
      <Card className="border-border/50 shadow-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl text-sidebar-primary">2단계: 데이터 입력</CardTitle>
            <CardDescription className="text-base mt-2">
              설정된 항목에 맞게 경력 데이터를 입력해주세요. 이 데이터는 AI 분석의 핵심 지식베이스가 됩니다.
            </CardDescription>
          </div>
          <Button variant="outline" onClick={handleAddRow}>
            <Plus className="w-4 h-4 mr-2" /> 행 추가
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-md border overflow-x-auto">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  {visibleColumns.map((col) => (
                    <TableHead key={col.id} className="min-w-[150px] font-semibold">
                      {col.name}
                    </TableHead>
                  ))}
                  <TableHead className="w-[80px] text-center">관리</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={visibleColumns.length + 1} className="h-32 text-center text-muted-foreground">
                      데이터가 없습니다. 우측 상단의 '행 추가' 버튼을 눌러 입력을 시작하세요.
                    </TableCell>
                  </TableRow>
                ) : (
                  entries.map((entry) => (
                    <TableRow key={entry.id}>
                      {visibleColumns.map((col) => (
                        <TableCell key={col.id} className="p-2">
                          <Input
                            value={entry.data[col.id] || ""}
                            onChange={(e) => handleCellChange(entry.id, col.id, e.target.value)}
                            placeholder={`${col.name} 입력`}
                            className="border-transparent hover:border-input focus:border-ring transition-colors shadow-none"
                          />
                        </TableCell>
                      ))}
                      <TableCell className="p-2 text-center">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-muted-foreground hover:text-destructive h-8 w-8"
                          onClick={() => handleDeleteRow(entry.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-between pt-8">
            <Button variant="outline" onClick={() => setCurrentStep("kb-1-columns")}>
              <ArrowLeft className="w-4 h-4 mr-2" /> 이전 단계
            </Button>
            <Button 
              size="lg" 
              className="px-8 shadow-sm hover-elevate"
              onClick={handleSave}
            >
              <Save className="w-4 h-4 mr-2" /> 지식베이스 저장
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
