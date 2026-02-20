import { db } from "@/config/db";
import { usersTable } from "@/config/schema";
import { currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req:NextRequest){
    const user=await currentUser();
    
    const userEmail = user?.emailAddresses?.[0]?.emailAddress;
    
    if(!user || !userEmail){
        console.log('Unauthorized: No user or email');
        return NextResponse.json({error: "Unauthorized"}, {status: 401});
    }
    
    console.log('User email:', userEmail);
    
    try{
        const users=await db.select().from(usersTable).where(eq(usersTable.email, userEmail));
        
        if(users?.length==0){
            console.log('Creating new user...');
            const result=await db.insert(usersTable).values({
                name:user.fullName || user.firstName || "",
                email:userEmail,
                credits:10
            }).returning();
            console.log('New user created:', result[0]);
            return NextResponse.json(result[0]);
        }
        console.log('Existing user found:', users[0]);
        return NextResponse.json(users[0]);
    }catch(e: any){
        console.error('User API Error:', e);
        return NextResponse.json({error: e.message || 'Database error'}, {status: 500});
    }
}