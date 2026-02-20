# Vapi Assistant Configuration Guide

## Preventing Automatic Disconnections

To prevent your voice agent from automatically disconnecting after the user finishes speaking, configure these settings in your Vapi assistant dashboard:

### Critical Settings (vapi.ai/dashboard/assistants)

#### 1. **Silence Timeout Settings**
- **Silence Timeout**: Set to **45-60 seconds** (default is often 10-15 seconds)
  - This controls how long the assistant waits before ending the call due to user silence
  - Higher values allow more thinking time for the user
  - Recommended: **60 seconds** for medical consultations

#### 2. **Max Call Duration**
- **Max Duration**: Set to **600+ seconds** (10+ minutes)
  - Default might be 120-300 seconds
  - Recommended: **600 seconds** (10 minutes) or more for medical consultations

#### 3. **End of Call Behavior**
- **End Call on Assistant Hang Up**: ❌ **DISABLE**
  - This prevents the assistant from ending the call when it thinks the conversation is over
  - The assistant should ask "Is there anything else I can help you with?" instead of hanging up

#### 4. **End Call Phrases** (Advanced Settings)
- Configure custom phrases that trigger call end:
  - Add: "goodbye doctor", "that's all thank you", "end call now"
  - Remove common phrases like: "thank you", "thanks", "okay"
  - Users often say "thank you" mid-conversation, so these shouldn't end the call

#### 5. **Response Timing**
- **Response Delay**: **0.8-1.5 seconds**
  - Prevents assistant from interrupting user who's thinking
  - Makes conversation feel more natural

#### 6. **Interruption Handling**
- **Interruption Sensitivity**: Set to **Medium** or **Low**
  - Prevents assistant from stopping mid-sentence if user makes noise
  - More natural conversation flow

### Assistant Prompt Configuration

Update your assistant's system prompt to encourage conversation continuity:

```
You are a compassionate medical AI assistant helping patients describe their symptoms.

CONVERSATION FLOW:
1. Greet the patient warmly
2. Ask about their symptoms one at a time
3. Ask follow-up questions for clarity
4. After gathering information, summarize what you learned
5. IMPORTANT: Always ask "Is there anything else you'd like to tell me about your symptoms?" before ending
6. Only end the conversation when the patient explicitly says they're done (e.g., "that's all", "goodbye")

NEVER:
- End the conversation after the first symptom description
- Hang up immediately after saying "thank you" or "get well soon"
- Assume the patient is done unless they explicitly say so

ALWAYS:
- Ask follow-up questions to get complete information
- Give the patient time to think
- Check if there's anything else before concluding
```

### Testing Your Configuration

After updating settings:

1. **Test silence handling**: Start a call, then stay silent for 30 seconds
   - ✅ Call should remain connected
   - ❌ If it disconnects, increase silence timeout

2. **Test conversation flow**: Have a multi-turn conversation
   - ✅ After answering, assistant should ask follow-up questions
   - ❌ If it ends too early, check "End Call on Assistant Hang Up" is disabled

3. **Test end phrases**: Say "thank you" mid-conversation
   - ✅ Call should continue
   - ❌ If it ends, remove "thank you" from end call phrases

### Code-Side Improvements (Already Implemented)

The following improvements have been added to your application:

1. **Conversation State Tracking**
   - Tracks when conversation naturally ends
   - Shows reconnect option instead of forcing user to restart completely

2. **Smart Reconnection**
   - "Continue Conversation" button appears after call ends
   - User can resume without losing context

3. **Better Error Handling**
   - Distinguishes between intentional disconnect and timeout
   - Provides helpful messages to user

4. **Last Message Tracking**
   - Monitors conversation activity
   - Helps detect if call ended due to silence vs. normal completion

## Troubleshooting

### Problem: Call ends after 30 seconds of silence
**Solution**: Increase "Silence Timeout" to 60 seconds in Vapi dashboard

### Problem: Call ends immediately after assistant says "goodbye"
**Solution**: 
1. Disable "End Call on Assistant Hang Up"
2. Update assistant prompt to ask "anything else?" before saying goodbye

### Problem: Call ends when user says "thank you"
**Solution**: Remove "thank you" from the "End Call Phrases" list

### Problem: Assistant interrupts user frequently
**Solution**: 
1. Increase "Response Delay" to 1.5 seconds
2. Set "Interruption Sensitivity" to Low

## Quick Checklist

Before deploying your medical voice agent:

- [ ] Silence Timeout ≥ 60 seconds
- [ ] Max Duration ≥ 600 seconds
- [ ] End Call on Assistant Hang Up is DISABLED
- [ ] End Call Phrases only include explicit goodbye phrases
- [ ] Response Delay is 0.8-1.5 seconds
- [ ] Interruption Sensitivity is Medium or Low
- [ ] Assistant prompt includes "always ask if there's anything else"
- [ ] Tested multi-turn conversations
- [ ] Tested silence handling (30+ seconds)
- [ ] Tested mid-conversation "thank you" doesn't end call

## Support

If you continue to experience disconnection issues:

1. Check Vapi dashboard > Logs to see why calls are ending
2. Review the call transcript to identify the trigger
3. Contact Vapi support with specific call ID for debugging
4. Check browser console for detailed error messages

---

**Last Updated**: January 2026
**Vapi Dashboard**: https://vapi.ai/dashboard
