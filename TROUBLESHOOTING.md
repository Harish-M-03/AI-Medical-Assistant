# Vapi Call Issues - Troubleshooting Guide

## Problem: Call Automatically Disconnects After Completing Conversation

### Root Cause
The Vapi assistant is configured to end calls after detecting silence or specific phrases (like "thank you"). This is causing premature disconnections even when the user wants to continue the conversation.

### ✅ Code-Side Fixes (Already Implemented)

The application now includes these improvements:

1. **Smart Reconnection Button**: After a call ends, you'll see a "Continue Conversation" button to easily restart
2. **Conversation State Tracking**: Detects if call ended due to timeout vs. normal completion
3. **Better Error Messages**: Shows why the call ended and how to fix it
4. **Last Message Tracking**: Monitors conversation activity to understand disconnection reasons

### 🔧 Vapi Assistant Configuration (YOU NEED TO DO THIS)

Go to [Vapi Dashboard > Assistants](https://vapi.ai/dashboard/assistants) and update these critical settings:

**Call Duration Settings:**
- **Max Duration**: Set to **600 seconds** (10 minutes) - allows longer consultations
- **Silence Timeout**: Set to **60 seconds** - gives user time to think between questions
- **Response Delay**: 0.8-1.5 seconds for natural conversation flow

**End Call Settings:**
- **End Call on Assistant Hang Up**: ❌ **MUST BE DISABLED**
- **End Call Phrases**: Remove "thank you", "thanks", "okay" - only keep explicit endings like:
  - "goodbye doctor"
  - "that's all thank you"  
  - "end call now"

**Interruption Settings:**
- **Interruption Sensitivity**: Set to **Medium** or **Low**
- Prevents assistant from cutting off or ending call prematurely

#### 2. Verify Assistant Model Configuration
- Ensure your assistant has a valid AI model configured (GPT-4, GPT-3.5, etc.)
- Check that the model has proper system prompts
- Verify the assistant has a **First Message** configured (greeting)

#### 3. Check Voice Settings
- Ensure a valid voice provider is selected (ElevenLabs, PlayHT, etc.)
- Verify voice settings are not set to end call on completion

#### 4. Monitor Console Logs
When testing, open browser console and watch for:
- ✅ Call started successfully
- 🎤 User speech started/ended
- 🤖 Assistant is responding...
- 📞 Call ended - Reason: [check the reason]

#### 5. Common Configuration Mistakes
- ❌ Max duration set too low (< 60 seconds)
- ❌ Silence timeout too aggressive (< 10 seconds)
- ❌ "End call on hang up" is enabled
- ❌ End call phrases include common words
- ❌ No first message configured
- ❌ Invalid or missing AI model configuration

### Testing Steps
1. Start a call
2. Wait for the assistant's greeting
3. Speak your query clearly
4. Wait for the response (don't interrupt)
5. Check console logs for any errors or unexpected call-end triggers

### Still Having Issues?
1. Check your Vapi dashboard for call logs and recordings
2. Review the transcript to see where the call terminated
3. Contact Vapi support with your assistant ID and call logs
