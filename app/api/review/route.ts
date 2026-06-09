import { NextResponse } from "next/server";

import pdf from "pdf-parse-fixed";

import OpenAI from "openai";

export const runtime = "nodejs";

const client = new OpenAI({
  apiKey: process.env.RESUME_API_KEY,
  baseURL: "https://api.groq.com/openai/v1",
});

export async function POST(req: Request) {
  try {
    // Form data
    const formData = await req.formData();

    // Resume PDF
    const file = formData.get("resume") as File;

    // Optional Job Description
    const jobDescription = formData.get("jobDescription") as string;

    // Validate file
    if (!file) {
      return NextResponse.json(
        {
          error: "No resume uploaded",
        },
        {
          status: 400,
        },
      );
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Extract PDF text
    let resumeText = "";

    try {
      const data = await pdf(buffer); //Get text from PDF buffer
      resumeText = data.text;
    } catch (err) {
      console.error(err);

      return NextResponse.json(
        {
          error:
            "Unsupported or corrupted PDF. Please upload a simple ATS-friendly PDF.",
        },
        {
          status: 400,
        },
      );
    }

    // Empty text check
    if (!resumeText.trim()) {
      return NextResponse.json(
        {
          error:
            "Could not extract text from PDF. Please upload a text-based PDF.",
        },
        {
          status: 400,
        },
      );
    }

    // Dynamic Prompt
    const prompt = jobDescription?.trim()
      ? `
You are an expert ATS and hiring evaluator.

Analyze the resume against the job description.

Return the response in EXACT markdown format:

**ATS Analysis Report**

**ATS Match Score:** XX/100

**Estimated Selection Chance:** XX%

**Strengths** XX%
- item
- item

**Missing Skills** XX%
- item
- item

**Missing Keywords**
- item
- item

**Areas for Improvement**
- item
- item

**ATS Optimization Tips**
- item
- item

**Final Verdict**

A short paragraph summarizing the overall fit.

JOB DESCRIPTION:
${jobDescription}

RESUME:
${resumeText}
`
      : `
You are an expert ATS resume reviewer.

Analyze this resume.

Return the response in EXACT markdown format:

# ATS Analysis Report

**ATS Score:** XX/100

## Strengths
- item
- item

## Weaknesses
- item
- item

## Missing Skills
- item
- item

## ATS Optimization Tips
- item
- item

## Final Verdict

A short paragraph summarizing the overall quality of the resume.

RESUME:
${resumeText}
`;

    // AI Analysis
    const completion = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",

      messages: [
        {
          //System
          role: "system",

          content: "You are an expert ATS resume reviewer.",
        },
        {
          //User
          role: "user",
          content: prompt,
        },
      ],
    });

    // AI Result
    const result = completion.choices[0].message.content;

    return NextResponse.json({
      result,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Something went wrong",
      },
      {
        status: 500,
      },
    );
  }
}
