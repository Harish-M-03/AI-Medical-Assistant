"use client"
import React, { useContext, useEffect, useState } from 'react';
import axios from 'axios';
import { useUser } from '@clerk/nextjs';
import { User } from '@clerk/nextjs/server';
import { UserDetailContext } from '@/context/UserDetailContext';
export type UsersDetail={
    name:string,
    email:string,
    credits:number
}
function Provider({
  children,
}: Readonly<{
  children: React.ReactNode;
}>){
    const {user}=useUser();
    const [userDetail,setUserDetail]=useState<any>(null);
    useEffect(()=>{
        if(user){
            CreateNewUser();
        }
    },[user])
    const CreateNewUser=async()=>{
        try{
            const result=await axios.post('/api/users');
            console.log(result.data);
            setUserDetail(result.data);
        }catch(error){
            console.error("Error creating/fetching user:", error);
        }
    }
    return(
        <div>
            <UserDetailContext.Provider value={{userDetail, setUserDetail}}>
            {children}
            </UserDetailContext.Provider>
        </div>
    )
}
export default Provider;