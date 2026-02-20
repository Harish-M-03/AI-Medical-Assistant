"use client";
import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
    DialogClose
} from "@/components/ui/dialog"
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowRight, Loader2 } from 'lucide-react';
import axios from 'axios';
import DoctorAgentCard, { doctorAgent } from './DoctorAgentCard';
import SuggestedDoctorCard from './SuggestedDoctorCard';
import { useRouter } from 'next/navigation';

function AddNewSessionDialog() { 
    const [note,setNote]=useState<string>();
    const [loading,setLoading]=useState<boolean>(false);
    const [suggestedDoctors,setSuggestedDoctors]=useState<doctorAgent[]>();
    const [selectedDoctor,setSelectedDoctor]=useState<doctorAgent>();
    const router=useRouter();
    
    const onStartConsultation=async ()=>{
        setLoading(true);
        
        console.log('Starting consultation with:');
        console.log('- Notes:', note);
        console.log('- Selected Doctor:', selectedDoctor);
        
        try {
            const result = await axios.post('/api/session-chat', {
                notes: note,
                selectedDoctor: selectedDoctor
            });
            
            console.log('SessionChatData:', result.data);
            
            if (result.data?.uid) {
                console.log('Session ID:', result.data.uid);
                router.push('/dashboard/medical-agent/' + result.data.uid);
            }
        } catch (error: any) {
            console.error('Session Creation Error:', error?.response?.data?.error || error.message);
        } finally {
            setLoading(false);
        }
    }
    
    const OnClickNext=async()=>{
        setLoading(true);
        try {
            const result=await axios.post('/api/suggest-doctors',{notes:note});
            
            if (result.data.error) {
                console.error('API Error:', result.data.error.message);
            } else {
                console.log('Success:', result.data);
                setSuggestedDoctors(result.data.suggested_doctors);
            }
        } catch (error: any) {
            console.error('Request Error:', error?.response?.data?.error?.message || error.message);
        } finally {
            setLoading(false);
        }
    }  
    
    return (
        <Dialog>
  <DialogTrigger asChild>
    <Button className='mt-3'>+ Start a Consultation</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Add Basic Details</DialogTitle>
      <DialogDescription asChild>
        {!suggestedDoctors?<div>
            <h2>Add Symptoms or Any Other Details</h2>
            <Textarea placeholder='Add Detail here...' className='h-[200px] mt-1' onChange={(e)=>setNote(e.target.value)}/>

        </div>:
        <div>
            <h2>Select the Doctor</h2>
        <div className='grid grid-cols-3 gap-5'>
            {suggestedDoctors.map((doctor,index)=>(
                <SuggestedDoctorCard key={index} doctorAgent={doctor} setSelectedDoctor={setSelectedDoctor}/>
            ))}
            </div></div>}
      </DialogDescription>
    </DialogHeader>
    <DialogFooter>
        <DialogClose asChild>
             <Button variant={'outline'}>Cancel</Button>
        </DialogClose>
        {!suggestedDoctors ? (
            <Button disabled={!note || loading} onClick={()=>OnClickNext()}>
                {loading ? <Loader2 className='animate-spin'/> : 'Next'} <ArrowRight />
            </Button>
        ) : (
            <Button  disabled={loading || !selectedDoctor} onClick={()=>onStartConsultation()}>
                {loading ? <Loader2 className='animate-spin'/> : 'Start Consultation'}
            </Button>
        )}
    </DialogFooter>
  </DialogContent>
</Dialog>
    );
}
export default AddNewSessionDialog;