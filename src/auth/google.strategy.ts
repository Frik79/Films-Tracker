import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Profile, Strategy } from "passport-google-oauth20";

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, "google") {
    constructor() {
        const clientID = process.env.GOOGLE_CLIENT_ID;
        const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
        const callbackURL = process.env.GOOGLE_CALLBACK_URL;

        if (!clientID || !clientSecret) {
            throw new Error("Missing Google OAuth environment variables");
        }

        super({
            clientID,
            clientSecret,
            callbackURL,
            scope: ["email", "profile"],
        });
    }

    async validate(accessToken: string, refreshToken: string, profile: Profile) {
        const email = profile.emails?.[0]?.value;

        return {
            googleId: profile.id,
            email,
            name: profile.displayName,
        };
    }
}