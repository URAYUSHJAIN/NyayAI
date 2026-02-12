import { InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { bedrockClient } from '../../shared/aws-clients.js';
import { AppError, ErrorCodes, ErrorMessages } from '../../shared/errors.js';
import { Deadline, Action, ExplanationSection } from '../../shared/types.js';

const MODEL_ID = 'anthropic.claude-3-haiku-20240307-v1:0';

export interface BedrockExplanationResult {
  summary: string;
  sections: ExplanationSection[];
  deadlines: Deadline[];
  actions: Action[];
}

function createSimplificationPrompt(text: string): string {
  return `You are a legal expert helping non-lawyers understand legal documents.

Document text:
${text}

Please provide:
1. A brief summary (2-3 sentences)
2. Detailed explanation in plain language organized into sections:
   - What This Document Is About
   - Your Rights
   - Your Obligations
   - Important Terms
3. List all deadlines with dates in ISO format (YYYY-MM-DD)
4. List all action items you must take

Format your response as JSON:
{
  "summary": "...",
  "sections": [{"title": "...", "content": "..."}],
  "deadlines": [{"date": "YYYY-MM-DD", "description": "..."}],
  "actions": [{"description": "...", "priority": "high|medium|low"}]
}

Provide ONLY the JSON response, no additional text.`;
}

export async function generateSimplifiedExplanation(
  extractedText: string
): Promise<BedrockExplanationResult> {
  try {
    const prompt = createSimplificationPrompt(extractedText);

    const command = new InvokeModelCommand({
      modelId: MODEL_ID,
      contentType: 'application/json',
      accept: 'application/json',
      body: JSON.stringify({
        anthropic_version: 'bedrock-2023-05-31',
        max_tokens: 4096,
        temperature: 0.3,
        messages: [
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    const response = await bedrockClient.send(command);
    const responseBody = JSON.parse(new TextDecoder().decode(response.body));

    // Extract content from Claude response
    const content = responseBody.content[0].text;
    const parsedContent = JSON.parse(content);

    // Add IDs and calculate urgency for deadlines
    const deadlines: Deadline[] = (parsedContent.deadlines || []).map(
      (dl: any, index: number) => ({
        id: `dl-${index + 1}`,
        date: dl.date,
        description: dl.description,
        urgency: calculateDeadlineUrgency(dl.date),
      })
    );

    // Add IDs to actions
    const actions: Action[] = (parsedContent.actions || []).map(
      (action: any, index: number) => ({
        id: `act-${index + 1}`,
        description: action.description,
        priority: action.priority || 'medium',
      })
    );

    return {
      summary: parsedContent.summary,
      sections: parsedContent.sections || [],
      deadlines,
      actions,
    };
  } catch (error) {
    console.error('Bedrock error:', error);
    throw new AppError(
      ErrorCodes.BEDROCK_FAILED,
      500,
      ErrorMessages[ErrorCodes.BEDROCK_FAILED]
    );
  }
}

function calculateDeadlineUrgency(dateString: string): 'low' | 'medium' | 'high' {
  try {
    const deadlineDate = new Date(dateString);
    const now = new Date();
    const daysUntilDeadline = Math.ceil(
      (deadlineDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDeadline <= 7) return 'high';
    if (daysUntilDeadline <= 30) return 'medium';
    return 'low';
  } catch {
    return 'medium';
  }
}
