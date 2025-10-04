import { Connection } from "mongoose";

declare global {
    var mongoose: {
        conn: Connection | null;
        promises: Promise<Connection> | null;
    };
}

export {};