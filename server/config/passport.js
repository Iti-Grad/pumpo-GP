import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { User } from '../models/User.model.js';
import { AuthService } from '../services/auth.service.js';

const configurePassport = () => {
    passport.use(new GoogleStrategy({
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL,
    },
    async (accessToken, refreshToken, profile, done) => {
        try {
            // 1. Check if user already exists by googleId
            let user = await User.findOne({ googleId: profile.id });

            if (user) {
                return done(null, user);
            }

            // 2. If not, check by email (maybe they signed up with email before)
            const email = profile.emails[0].value;
            user = await User.findOne({ email });

            if (user) {
                // Link Google ID to existing account
                user.googleId = profile.id;
                user.avatar = profile.photos[0]?.value;
                await user.save({ validateBeforeSave: false });
                return done(null, user);
            }

            // 3. Create new user if doesn't exist
            const username = profile.displayName.replace(/\s+/g, '').toLowerCase() + Math.floor(Math.random() * 1000);
            
            user = await User.create({
                fullName: profile.displayName,
                email: email,
                username: username,
                googleId: profile.id,
                avatar: profile.photos[0]?.value,
                isEmailVerified: true, // Google emails are already verified
            });

            return done(null, user);
        } catch (error) {
            return done(error, null);
        }
    }));

    // These are required for passport-session
    passport.serializeUser((user, done) => {
        done(null, user._id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (error) {
            done(error, null);
        }
    });
};

export default configurePassport;
