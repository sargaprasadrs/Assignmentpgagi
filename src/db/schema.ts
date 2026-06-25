import {
  pgTable,
  text,
  integer,
  timestamp,
  serial,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations, sql } from "drizzle-orm";

export const difficultyEnum = pgEnum("difficulty", ["Junior", "Mid", "Senior"]);

export const interviewTypeEnum = pgEnum("interview_type", [
  "Technical",
  "Behavioral",
  "System Design",
]);

export const sessionStatusEnum = pgEnum("session_status", [
  "in_progress",
  "completed",
  "abandoned",
]);

export const resumes = pgTable("resumes", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  skills: text("skills").array().notNull().default(sql`'{}'::text[]`),
  experience: text("experience").array().notNull().default(sql`'{}'::text[]`),
  filename: text("filename").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  sessionId: text("session_id").primaryKey(),
  resumeId: text("resume_id").references(() => resumes.id, { onDelete: "set null" }),
  role: text("role").notNull(),
  interviewType: interviewTypeEnum("interview_type").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  currentQuestionIndex: integer("current_question_index").notNull().default(1),
  totalQuestions: integer("total_questions").notNull().default(3),
  status: sessionStatusEnum("status").notNull().default("in_progress"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const questions = pgTable("questions", {
  id: text("id").primaryKey(),
  role: text("role").notNull(),
  type: interviewTypeEnum("type").notNull(),
  difficulty: difficultyEnum("difficulty").notNull(),
  text: text("text").notNull(),
});

export const sessionQuestions = pgTable("session_questions", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => sessions.sessionId, { onDelete: "cascade" }),
  questionId: text("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  orderIndex: integer("order_index").notNull(),
});

export const answers = pgTable("answers", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => sessions.sessionId, { onDelete: "cascade" }),
  questionId: text("question_id").notNull(),
  questionText: text("question_text").notNull(),
  answerText: text("answer_text").notNull().default(""),
  feedback: text("feedback").notNull().default(""),
  score: integer("score").notNull().default(0),
  responseTimeSeconds: integer("response_time_seconds").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const questionsRelations = relations(questions, ({ many }) => ({
  sessionQuestions: many(sessionQuestions),
}));

export const resumesRelations = relations(resumes, ({ many }) => ({
  sessions: many(sessions),
}));

export const sessionsRelations = relations(sessions, ({ one, many }) => ({
  resume: one(resumes, {
    fields: [sessions.resumeId],
    references: [resumes.id],
  }),
  sessionQuestions: many(sessionQuestions),
  answers: many(answers),
}));

export const sessionQuestionsRelations = relations(
  sessionQuestions,
  ({ one }) => ({
    session: one(sessions, {
      fields: [sessionQuestions.sessionId],
      references: [sessions.sessionId],
    }),
    question: one(questions, {
      fields: [sessionQuestions.questionId],
      references: [questions.id],
    }),
  })
);

export const answersRelations = relations(answers, ({ one }) => ({
  session: one(sessions, {
    fields: [answers.sessionId],
    references: [sessions.sessionId],
  }),
}));
