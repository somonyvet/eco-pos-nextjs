// MongoDB connection disabled while building the UI. Uncomment to reconnect.
// import mongoose from "mongoose";
//
// const MONGODB_URI = process.env.MONGODB_URI;
//
// if (!MONGODB_URI)
//     throw new Error('Undefined MONGODB_URI!');
//
// let cached = (global as any).mongoose;
//
// if (!cached)
//     cached = (global as any).mongoose = {conn: null, promise: null};
//
// const connectDb = async () => {
//     if (cached.conn)
//         return cached.conn;
//
//     if (!cached.promise) {
//         cached.promise = await mongoose.connect(MONGODB_URI, {
//             autoIndex: true,
//         }).then(res => {
//             console.log("DB is connected");
//             return res;
//         })
//     }
//
//     cached.conn = cached.promise;
//     return cached.conn;
// }

// Temporary stub so the API files that import connectDb still compile.
const connectDb = async () => null;

export default connectDb
