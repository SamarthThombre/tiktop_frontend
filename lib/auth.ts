import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { conntodb } from "./db";
import bcrypt from "bcryptjs";
import User from "@/models/User";


export const authOptions : NextAuthOptions = { 
    providers: [    
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: { label: "Email", type: "text", placeholder: "example@example.com" },
                password: { label: "Password", type: "password" }
        },
        async authorize(credentials){
            if(!credentials?.email || !credentials?.password){
                throw new Error("Missing Email or Password");
            } 

            try {
                await conntodb()
                const user = await User.findOne({email: credentials.email })

                if(!user){
                    throw new Error("No user found with this email");
                }

                const isValid = await bcrypt.compare(
                    credentials.password,
                    user.password
                )

                if (!isValid) {
                    throw new Error("Invalid Password");
                }

                return{
                    id:user._id.toString(),
                    email: user.email
                }
            } catch (error) {
                console.error("Auth error")
                throw error;
            }
        }
    })  
    ],
    callbacks:{
        async jwt({ token, user}){
            if(user){
                token.id = user.id ;
            }
            return token;
        },
        async session({ session, token }) {
            if (session.user) {
            session.user.id = token.id as string;
        }   
        return session;
    }
    },
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60,
    },
    
    secret: process.env.NEXTAUTH_SECRET,
};

