import { openai } from '@/config/OpenAiModel';
import { AIDoctorAgents } from '@/shared/list';
import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from "@clerk/nextjs/server";

export async function POST(req:NextRequest) {
    try {
        // Check authentication
        const user = await currentUser();
        if (!user) {
            return NextResponse.json(
                { error: { message: 'Unauthorized - Please sign in' } },
                { status: 401 }
            );
        }

        const {notes} = await req.json();
        
        if (!notes) {
            return NextResponse.json(
                { error: { message: 'Notes are required' } },
                { status: 400 }
            );
        }

        const completion = await openai.chat.completions.create({
            model: 'google/gemini-3-flash-preview',
            max_tokens: 2000,
            messages: [
                {role:'system', content:JSON.stringify(AIDoctorAgents)},
                {
                    role: "user",
                    content: "User Notes/Symptoms:"+notes+", Based on the user's notes and symptoms, please suggest a list of doctors from the provided data. For each suggested doctor, return the complete doctor object (id, specialist, description, image, agentPrompt) along with a 'reasoning' field explaining why this doctor is recommended. Return the response as a JSON object with a 'suggested_doctors' array. Format: {suggested_doctors: [{id, specialist, description, image, agentPrompt, reasoning}]}"
                },
            ],
        });
        
        const rawResp = completion.choices[0].message.content;
        
        // Remove markdown code blocks
        let Resp = rawResp?.trim().replace(/```json\s*/g, '').replace(/```\s*/g, '');
        
        // Extract JSON from response - find first { to last }
        if (Resp) {
            const firstBrace = Resp.indexOf('{');
            const lastBrace = Resp.lastIndexOf('}');
            
            if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
                Resp = Resp.substring(firstBrace, lastBrace + 1);
            }
        }
        
        const JSONResp = JSON.parse(Resp || '{}');
        
        return NextResponse.json(JSONResp);
        
    } catch(err: any) {
        console.error('OpenRouter API Error:', err);
        return NextResponse.json(
            { error: { message: err.message || 'Failed to get doctor suggestions' } },
            { status: err.status || 500 }
        );
    }
}