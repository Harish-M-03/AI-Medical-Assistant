import { NextRequest, NextResponse } from "next/server";
import { db } from '@/config/db';
import { SessionChatTable } from "@/config/schema";
import { v4 as uuidv4 } from 'uuid';
import { currentUser } from "@clerk/nextjs/server";
import { eq, and } from "drizzle-orm";

export async function POST(req: NextRequest) {
    const { notes, selectedDoctor } = await req.json();
    const user = await currentUser();
    
    console.log('API received - notes:', notes);
    console.log('API received - selectedDoctor:', selectedDoctor);
    console.log('User email:', user?.emailAddresses?.[0]?.emailAddress);
    
    try {
        const sessionId = uuidv4();
        
        // Convert selectedDoctor to JSON string if it's an object
        const doctorData = typeof selectedDoctor === 'object' 
            ? JSON.stringify(selectedDoctor) 
            : selectedDoctor;
        
        const result = await db.insert(SessionChatTable).values({
            uid: sessionId,
            createdBy: user?.emailAddresses?.[0]?.emailAddress || '',
            notes: notes,
            suggestedDoctor: doctorData,
            createdOn: (new Date()).toString()
        }).returning();
        
        console.log('Database insert successful:', result[0]);
        return NextResponse.json(result[0]);
    } catch (e: any) {
        console.error('Session Chat Error:', e);
        return NextResponse.json(
            { error: e.message || 'Failed to create session' },
            { status: 500 }
        );
    }
}

export async function GET(req: NextRequest) {
    try {
        const { searchParams } = new URL(req.url);
        const sessionId = searchParams.get('sessionId');
        const user = await currentUser();
        
        if (!user) {
            return NextResponse.json(
                { error: 'Unauthorized - Please sign in' },
                { status: 401 }
            );
        }
        
        if (!sessionId) {
            return NextResponse.json(
                { error: 'Session ID is required' },
                { status: 400 }
            );
        }
        
        console.log('Fetching session:', sessionId);
        console.log('For user:', user.emailAddresses?.[0]?.emailAddress);
        
        const result = await db.select().from(SessionChatTable)
            .where(and(
                eq(SessionChatTable.uid, sessionId),
                eq(SessionChatTable.createdBy, user.emailAddresses?.[0]?.emailAddress || '')
            ));
        
        if (!result || result.length === 0) {
            return NextResponse.json(
                { error: 'Session not found' },
                { status: 404 }
            );
        }
        
        console.log('Raw session from DB:', result[0]);
        console.log('SuggestedDoctor from DB:', result[0].suggestedDoctor);
        
        // Parse suggestedDoctor if it's a string
        const sessionData = {
            ...result[0],
            suggestedDoctor: result[0].suggestedDoctor 
                ? (typeof result[0].suggestedDoctor === 'string' 
                    ? JSON.parse(result[0].suggestedDoctor) 
                    : result[0].suggestedDoctor)
                : null
        };
        
        console.log('Returning session data:', sessionData);
        return NextResponse.json(sessionData);
        
    } catch (error: any) {
        console.error('GET Session Error:', error);
        return NextResponse.json(
            { error: error.message || 'Failed to fetch session' },
            { status: 500 }
        );
    }
}