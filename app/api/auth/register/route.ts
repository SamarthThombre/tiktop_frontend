import { conntodb } from "@/lib/db"
import User from "@/models/User";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request : NextRequest) {
    try {
        const {email, password } = await request.json()

        if (!email || !password) {
            return NextResponse.json({
                error: "Email and Password is required" } , {
                    status:400
                }
            );
        }

        await conntodb()

        const existingUser = await User.findOne({email});
        
        if (existingUser) {
            return NextResponse.json({
                error: "User already Regestered" } , {
                    status:400
                }
            );
        }

        await User.create({
            email,
            password
        })
        
        return NextResponse.json({
            message : "User Regestered Sucessfully" } , {
                status:200
            }
        );

    } catch (error) {
        console.error("Regestration err",error);
        
        return NextResponse.json({
                error: "Failed to Regester User" } , {
                    status:400
                }
            );
    }
}