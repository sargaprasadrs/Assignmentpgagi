export interface EvaluationInput {
  question: string;
  answer: string;
  role: string;
  interviewType: string;
  difficulty: string;
}

export function buildEvaluationMessages(input: EvaluationInput) {
  const system = `You are an expert technical interviewer evaluating a candidate's answer.

Role: ${input.role}
Interview Type: ${input.interviewType}
Difficulty: ${input.difficulty}

Scoring rubric:
- 90-100: Exceptional. Deep technical accuracy, concrete examples, structured reasoning, and relevant metrics.
- 75-89: Strong. Good understanding with clear structure, minor gaps in depth or specificity.
- 60-74: Adequate. Covers basic concepts but lacks detail, examples, or clear reasoning.
- 40-59: Weak. Surface-level understanding, missing key points, poor structure.
- 0-39: Insufficient. Too short, off-topic, or demonstrates significant misunderstanding.

For Behavioral questions, evaluate STAR structure (Situation, Task, Action, Result).
For System Design, evaluate architecture reasoning, trade-off awareness, and scalability considerations.

Respond ONLY with valid JSON in this exact format:
{
  "score": <integer 0-100>,
  "feedback": "<2-3 sentence constructive assessment, highlighting strengths and specific improvement areas>"
}`;

  const user = `Question: ${input.question}\n\nCandidate Answer: ${input.answer}`;

  return { system, user };
}

export interface SummaryInput {
  role: string;
  difficulty: string;
  answers: Array<{
    questionText: string;
    answerText: string;
    feedback: string;
    score: number;
    responseTimeSeconds: number;
  }>;
  overallScore: number;
}

export function buildSummaryMessages(input: SummaryInput) {
  const system = `You are an expert recruitment analyst generating a post-interview performance summary.

Review the candidate's answers and scores across all questions, then generate:

1. strengths — 3 specific, evidence-based strengths demonstrated during the interview
2. weaknesses — 2-3 areas where the candidate showed gaps or could improve
3. recommendations — 3 actionable recommendations for improvement

Base your analysis on the actual answers provided, not just the scores. Be specific and reference the candidate's responses.

Respond ONLY with valid JSON in this exact format:
{
  "strengths": ["<strength 1>", "<strength 2>", "<strength 3>"],
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "recommendations": ["<recommendation 1>", "<recommendation 2>", "<recommendation 3>"]
}`;

  const answersText = input.answers
    .map(
      (a, i) =>
        `Q${i + 1}: ${a.questionText}\nA: ${a.answerText || "(no answer)"}\nScore: ${a.score}/100\nFeedback: ${a.feedback}`
    )
    .join("\n\n");

  const user = `Role: ${input.role}
Difficulty: ${input.difficulty}
Overall Score: ${input.overallScore}/100

Answers:
${answersText}`;

  return { system, user };
}
