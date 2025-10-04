import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI){
    throw Error("plese define mongodv_uri in env ")
}

let cached = global.mongoose;

if(!cached){
    cached = global.mongoose = { conn: null, promises:null}
}

export async function conntodb(){
    if(cached.conn){
        return cached.conn
    } 
    if(!cached.promises){
        mongoose.connect(MONGODB_URI).then(() =>mongoose.connection )
    }

    try {
        cached.conn = await cached.promises
    } catch (error) {
        cached.promises = null
        throw error
    }

    return cached.conn
}