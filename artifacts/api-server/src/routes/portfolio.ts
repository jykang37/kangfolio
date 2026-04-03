import { Router, type IRouter } from "express";
import Anthropic from "@anthropic-ai/sdk";
import { logger } from "../lib/logger";

const router: IRouter = Router();

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-sonnet-4-5";

function formatKnowledgeBase(knowledgeBase: {
  columns: { id: string; name: string; visible: boolean }[];
  entries: { id: string; data: Record<string, string> }[];
}): string {
  const visibleColumns = knowledgeBase.columns.filter((c) => c.visible);
  if (knowledgeBase.entries.length === 0) {
    return "지식베이스 데이터가 없습니다.";
  }

  const header = visibleColumns.map((c) => c.name).join(" | ");
  const separator = visibleColumns.map(() => "---").join(" | ");
  const rows = knowledgeBase.entries.map((entry) =>
    visibleColumns.map((col) => entry.data[col.id] ?? "").join(" | ")
  );

  return `| ${header} |\n| ${separator} |\n${rows.map((r) => `| ${r} |`).join("\n")}`;
}

async function streamResponse(
  res: import("express").Response,
  messages: Anthropic.MessageParam[],
  systemPrompt: string
): Promise<void> {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Access-Control-Allow-Origin", "*");

  try {
    const stream = anthropic.messages.stream({
      model: MODEL,
      max_tokens: 4096,
      system: systemPrompt,
      messages,
    });

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        res.write(`data: ${JSON.stringify({ done: false, content: event.delta.text })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    logger.error({ err }, "Error calling Claude API");
    res.write(
      `data: ${JSON.stringify({ done: true, error: "AI 응답 생성 중 오류가 발생했습니다." })}\n\n`
    );
    res.end();
  }
}

router.post("/portfolio/analyze", async (req, res): Promise<void> => {
  const { jobPosting, knowledgeBase } = req.body as {
    jobPosting: string;
    knowledgeBase: {
      columns: { id: string; name: string; visible: boolean }[];
      entries: { id: string; data: Record<string, string> }[];
    };
  };

  if (!jobPosting || !knowledgeBase) {
    res.status(400).json({ error: "jobPosting과 knowledgeBase가 필요합니다." });
    return;
  }

  const kbText = formatKnowledgeBase(knowledgeBase);

  const systemPrompt = `당신은 전문 커리어 컨설턴트이자 포트폴리오 최적화 전문가입니다. 
사용자의 경력 데이터(지식베이스)를 분석하고, 채용 공고에 최적화된 포트폴리오 전략을 제공합니다.

사용자의 경력 지식베이스:
${kbText}

분석 시 반드시 다음 5개 섹션을 순서대로, 각 섹션 시작 시 "###SECTION_START:섹션번호###" 마커를 출력하세요:
###SECTION_START:1### - ① 기업 내실 및 성장성 분석
###SECTION_START:2### - ② JD 심층 해독 (필수/우대 역량 매칭)
###SECTION_START:3### - ③ 합격률 및 전략 분석
###SECTION_START:4### - ④ 면접 대비 역질문 리스트
###SECTION_START:5### - ⑤ 포트폴리오 최적화 경력 Top3 추출 (필살기/차별화/조직관리)

각 섹션은 구체적이고 실용적인 내용으로 작성하세요. 마크다운 형식을 사용하세요.`;

  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `다음 채용 공고를 분석해주세요:\n\n${jobPosting}`,
    },
  ];

  req.log.info("Analyzing job posting");
  await streamResponse(res, messages, systemPrompt);
});

router.post("/portfolio/chat", async (req, res): Promise<void> => {
  const { messages, knowledgeBase, jobPosting, analysisContext } = req.body as {
    messages: { role: "user" | "assistant"; content: string }[];
    knowledgeBase: {
      columns: { id: string; name: string; visible: boolean }[];
      entries: { id: string; data: Record<string, string> }[];
    };
    jobPosting?: string;
    analysisContext?: string;
  };

  if (!messages || !knowledgeBase) {
    res.status(400).json({ error: "messages와 knowledgeBase가 필요합니다." });
    return;
  }

  const kbText = formatKnowledgeBase(knowledgeBase);

  let systemPrompt = `당신은 전문 커리어 컨설턴트이자 포트폴리오 최적화 전문가입니다.
사용자의 경력 데이터와 채용 공고를 바탕으로 포트폴리오 전략 수립을 도와줍니다.

사용자의 경력 지식베이스:
${kbText}`;

  if (jobPosting) {
    systemPrompt += `\n\n지원 중인 채용 공고:\n${jobPosting}`;
  }

  if (analysisContext) {
    systemPrompt += `\n\n이전 분석 결과 요약:\n${analysisContext}`;
  }

  systemPrompt += `\n\n사용자의 질문에 대해 구체적이고 실용적인 답변을 제공하세요. 마크다운 형식을 사용하세요.`;

  const claudeMessages: Anthropic.MessageParam[] = messages.map((m) => ({
    role: m.role,
    content: m.content,
  }));

  req.log.info("Processing chat message");
  await streamResponse(res, claudeMessages, systemPrompt);
});

router.post("/portfolio/manuscript", async (req, res): Promise<void> => {
  const { jobPosting, knowledgeBase, analysisContext, selectedCareers } =
    req.body as {
      jobPosting: string;
      knowledgeBase: {
        columns: { id: string; name: string; visible: boolean }[];
        entries: { id: string; data: Record<string, string> }[];
      };
      analysisContext?: string;
      selectedCareers: string[];
    };

  if (!jobPosting || !knowledgeBase) {
    res.status(400).json({ error: "jobPosting과 knowledgeBase가 필요합니다." });
    return;
  }

  const kbText = formatKnowledgeBase(knowledgeBase);

  let systemPrompt = `당신은 전문 포트폴리오 작성 전문가입니다. 
사용자의 경력 데이터를 바탕으로 채용 공고에 최적화된 포트폴리오 원고를 작성합니다.

사용자의 경력 지식베이스:
${kbText}

채용 공고:
${jobPosting}`;

  if (analysisContext) {
    systemPrompt += `\n\n분석 컨텍스트:\n${analysisContext}`;
  }

  if (selectedCareers.length > 0) {
    systemPrompt += `\n\n중점적으로 활용할 경력/프로젝트:\n${selectedCareers.join("\n")}`;
  }

  systemPrompt += `\n\n다음 구조로 포트폴리오 원고를 작성하세요:
1. 자기소개 및 핵심 역량 요약
2. 주요 프로젝트 경험 (3개, 각각 STAR 기법으로: 상황/과제 → 역할/행동 → 결과/성과)
3. 지원 직무에 대한 비전 및 기여 계획

- 채용 공고의 키워드와 요구사항을 자연스럽게 반영하세요.
- 구체적인 수치와 성과를 포함하세요.
- 합격 가능성을 높이는 전략적 표현을 사용하세요.
- 마크다운 형식으로 작성하세요.`;

  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: "위의 정보를 바탕으로 포트폴리오 원고를 작성해주세요.",
    },
  ];

  req.log.info("Generating portfolio manuscript");
  await streamResponse(res, messages, systemPrompt);
});

export default router;
