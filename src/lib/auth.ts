// import { betterAuth } from "better-auth";
// import { MongoClient } from "mongodb";
// import { mongodbAdapter } from "@better-auth/mongo-adapter";

// const client = new MongoClient(process.env.DB_URL as string);
// const db = client.db("digital-market");

// export const auth = betterAuth({
//   database: mongodbAdapter(db, {
//     client,
//   }),
  
//   user: {
//    additionalFields: {
//     role: {
//         type: ["admin", "seller", "buyer"],
//         input: false,
//         defaultValue: "buyer",
//     }
//    }
//   },

//   emailAndPassword: { 
//     enabled: true, 
//   }, 
// });


import { betterAuth} from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const mongoUrl = process.env.DB_URL;

if (!mongoUrl) {
  throw new Error("DB_URL is not configured.");
}

const client = new MongoClient(mongoUrl);

export const db = client.db("digital-market");

export const auth = betterAuth({
  database: mongodbAdapter(db, {
    client,
  }),

  user: {
    additionalFields: {
      role: {
        type: ["admin", "seller", "buyer"],
        input: false,
        defaultValue: "buyer",
      },
    },
  },

  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
  github: {
    clientId: process.env.GITHUB_CLIENT_ID as string,
    clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
  },
},
  plugins: [
    jwt()
  ], session: {
    cookieCache: {
      enabled: true,
      strategy: "jwt",
      maxAge: 7 * 24 * 60 * 60
    }
  }
});
