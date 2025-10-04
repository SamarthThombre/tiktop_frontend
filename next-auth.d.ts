import NextAuth, {DefaultSession} from "next-auth";

declare module "next-auth"{

    interface Sesson {
        user: {
            id:string;
        } & DefaultSession["user"]
    }
}