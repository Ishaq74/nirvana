import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization } from "better-auth/plugins";
import { getPgClient } from "@lib/drizzle";


const client = getPgClient();

export const auth = betterAuth({
    database: drizzleAdapter(client, {
        provider: "pg",
    }),
    emailAndPassword: {
        enabled: true,
    },
    plugins: [
        organization()
    ]
});