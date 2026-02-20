"use client"
import React,{useState,useEffect} from 'react';
import axios from 'axios';
import { useParams } from 'next/navigation';
import { doctorAgent } from '../../_components/DoctorAgentCard';
import { Circle,PhoneCall, PhoneOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import Vapi from '@vapi-ai/web';
type SessionDetail={
  id:number,
  notes:string,
  sessionId:string,
  report:JSON,
  suggestedDoctor:doctorAgent,
  createdOn:string
}
function MedicalVoiceAgent(){
  const {sessionId}=useParams();
  const [sessionDetail,setSessionDetail]=useState<SessionDetail|null>(null); 
  const [callStarted,setCallStarted]=useState<boolean>(false);
  const [connectionStatus,setConnectionStatus]=useState<string>('Not Connected');
  const [vapi] = useState(() => {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY;
    if (!apiKey) {
      console.error('VAPI API KEY is not configured!');
    }
    return new Vapi(apiKey!);
  });
  
  const GetSessionDetails=async()=>{
    const result=await axios.get('/api/session-chat?sessionId='+sessionId);
    console.log(result.data);
    setSessionDetail(result.data);
  }
  
  useEffect(()=>{ 
    sessionId&&GetSessionDetails();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[sessionId]);
  
  useEffect(() => {
    // Suppress known Vapi console errors
    const originalError = console.error;
    console.error = (...args: any[]) => {
      const errorMsg = args.join(' ');
      // Filter out known benign Vapi errors
      if (
        errorMsg.includes('Meeting has ended') ||
        errorMsg.includes('Meeting ended') ||
        errorMsg.includes('WASM_OR_WORKER_NOT_READY') ||
        errorMsg.includes('krisp processor')
      ) {
        return; // Suppress these errors
      }
      originalError.apply(console, args);
    };

    return () => {
      console.error = originalError; // Restore on cleanup
    };
  }, []);
  
  useEffect(() => {
    // Setup event listeners
    vapi.on('call-start', () => {
      console.log('✅ Call started successfully');
      setCallStarted(true);
      setConnectionStatus('Connected');
    });

    vapi.on('call-end', () => {
      console.log('❌ Call ended');
      setCallStarted(false);
      setConnectionStatus('Call Ended');
    });

    vapi.on('speech-start', () => {
      console.log('🎤 Assistant speaking...');
      setConnectionStatus('Assistant Speaking');
    });

    vapi.on('speech-end', () => {
      console.log('🎤 Assistant finished speaking');
      setConnectionStatus('Listening...');
    });

    vapi.on('volume-level', (volume) => {
      // Track that audio is working
      if (volume > 0.1) {
        console.log('🔊 Audio detected:', volume);
      }
    });

    vapi.on('error', (error) => {
      // Silently handle Vapi errors - they're mostly internal cleanup issues
      // Only act on meaningful errors
      if (error && typeof error === 'object') {
        const errorStr = JSON.stringify(error);
        // Check if error has meaningful content (not just empty object)
        if (errorStr !== '{}' && error.message && !error.message.includes('Meeting has ended')) {
          console.warn('⚠️ Vapi encountered an issue:', error.message);
        }
      }
      // Don't change call state - let call-end event handle state changes
    });

    vapi.on('message', (message) => {
      console.log('📨 Message received:', message);
      if (message.type === 'transcript') {
        console.log(`💬 ${message.role}: ${message.transcript}`);
      }
      if (message.type === 'function-call') {
        console.log('🔧 Function call:', message);
      }
      if (message.type === 'hang') {
        console.log('📞 Call ended by assistant');
      }
      if (message.type === 'status-update') {
        console.log(`📊 Status: ${message.status}`);
        if (message.status === 'ended') {
          console.error(`🚨 CALL ENDED - Reason: ${message.endedReason}`);
          
          // Show user-friendly error based on end reason
          if (message.endedReason === 'assistant-not-found') {
            alert('❌ Assistant not found. Please check your Assistant ID configuration.');
          } else if (message.endedReason === 'assistant-request-failed') {
            alert('❌ Failed to load assistant. Please check your Vapi account and assistant configuration.');
          } else if (message.endedReason === 'customer-ended-call') {
            console.warn('⚠️ Call ended immediately - This usually means the assistant has no "First Message" configured or ended the call instantly. Please check your Vapi assistant settings.');
          }
        }
      }
    });

    // Cleanup on unmount
    return () => {
      // Only stop if a call is active to prevent cleanup errors
      if (callStarted) {
        try {
          vapi.stop();
        } catch (e) {
          // Silently handle cleanup errors
        }
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [callStarted]);

  const StartCall = async () => {
    const assistantId = process.env.NEXT_PUBLIC_VAPI_VOICE_ASSISTANT_ID;
    
    if (!assistantId) {
      console.error('❌ VAPI_VOICE_ASSISTANT_ID is not configured!');
      alert('Voice Assistant is not configured. Please check your environment variables.');
      return;
    }
    
    // Request microphone permissions first
    console.log('🎤 Requesting microphone permissions...');
    setConnectionStatus('Requesting Microphone...');
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      console.log('✅ Microphone access granted');
      
      // Stop the test stream - Vapi will create its own
      stream.getTracks().forEach(track => track.stop());
      
      console.log('🔄 Starting call with assistant ID:', assistantId);
      setConnectionStatus('Connecting...');
      
      await vapi.start(assistantId);
      console.log('✅ Call start initiated');
    } catch (error: any) {
      console.error('❌ Failed to start call:', error);
      setCallStarted(false);
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        setConnectionStatus('Microphone Denied');
        alert('Microphone access is required for voice calls. Please allow microphone access and try again.');
      } else if (error.name === 'NotFoundError') {
        setConnectionStatus('No Microphone Found');
        alert('No microphone found. Please connect a microphone and try again.');
      } else {
        setConnectionStatus('Connection Failed');
        alert(`Failed to start call: ${error.message || 'Unknown error'}`);
      }
    }
  };

  const StopCall = () => {
    if (callStarted) {
      try {
        vapi.stop();
        setCallStarted(false);
      } catch (error) {
        // Silently handle stop errors as they're usually cleanup-related
        setCallStarted(false);
      }
    }
  }; 
  return(
    <div className='p-5 min-h-screen bg-gray-50'>
      <div className='flex justify-between items-center mb-10'>
        <h2 className='p-2 px-3 border rounded-md flex gap-2 items-center bg-white'>
          <Circle className={`h-4 w-4 rounded-full ${callStarted?'bg-green-500':'bg-red-500'}`}/>{connectionStatus}
        </h2>
        <h2 className='font-bold text-xl text-gray-400'>00:00</h2>
      </div>
      
      <div className='flex flex-col items-center justify-center'>
        {sessionDetail?.suggestedDoctor && (
          <div className='text-center mb-8'>
            <div className='mb-4'>
              <Image 
                src={sessionDetail.suggestedDoctor.image} 
                alt={sessionDetail.suggestedDoctor.specialist || 'Doctor'} 
                width={150} 
                height={150}
                className='rounded-full object-cover mx-auto border-4 border-white shadow-lg'
                unoptimized
              />
            </div>
            <h3 className='font-bold text-2xl mb-2'>
              {sessionDetail.suggestedDoctor.specialist}
            </h3>
            <p className='text-gray-500 text-sm'>AI Medical Voice Agent</p>
          </div>
        )}
        {!callStarted?<Button className='mt-20' onClick={StartCall}><PhoneCall/>Start Call</Button>
        :<Button variant={'destructive'} onClick={StopCall}><PhoneOff/>Disconnect</Button>}
        
        {/* Debug info in development */}
        {process.env.NODE_ENV === 'development' && (
          <div className='mt-4 text-xs text-gray-500'>
            <p>API Key: {process.env.NEXT_PUBLIC_VAPI_API_KEY ? '✓ Set' : '✗ Missing'}</p>
            <p>Assistant ID: {process.env.NEXT_PUBLIC_VAPI_VOICE_ASSISTANT_ID ? '✓ Set' : '✗ Missing'}</p>
            <p className='text-orange-500 mt-2'>Check browser console for detailed logs</p>
          </div>
        )}
        
        {sessionDetail?.notes && (
          <div className='bg-white rounded-lg shadow-md p-5 max-w-md w-full mt-6'>
            <h3 className='font-bold mb-2'>Your Symptoms:</h3>
            <p className='text-gray-700 text-sm'>{sessionDetail.notes}</p>
          </div>
        )}
        
      </div>
    </div>
  )
} 
export default MedicalVoiceAgent