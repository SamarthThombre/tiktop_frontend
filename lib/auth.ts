import { NextAuthOptions, Session } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { conntodb } from "./db";
import bcrypt from "bcryptjs";
import User from "@/models/User";


declare module "next-auth" {
    interface Session {
        user: {
            id?: string;
            name?: string | null;
            email?: string | null;
            image?: string | null;
        }
    }
}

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

                const isVlaid = await bcrypt.compare(
                    credentials.password,
                    user.password
                )

                if (!isVlaid) {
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
        async session({ session, token, user}){
            if(session.user){
                session.user.id = token.id = user.id as string ;
            }
            return session;
        }
    },
    pages:{
        signIn: "/lognin",
        error: "/lognin",
    },
    session: {
        strategy: "jwt",
        maxAge: 30 * 24 * 60 * 60,
    },
    secret: process.env.NEXTAUTH_SECRET,
};

