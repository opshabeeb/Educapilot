import { Strategy as LocalStrategy } from "passport-local";
import Admins from "../modals/Admin.js";
import { comparePassword } from "../helpers/auth.js";

// Verify function
export async function verify(username, password, done) {
  try {
    const admin = await Admins.findOne({ username }).select("+password");

    if (!admin) {
      return done(null, false, { message: "Incorrect username or password." });
    }

    const isPasswordValid = await comparePassword(password, admin.password);
    if (!isPasswordValid) {
      return done(null, false, { message: "Incorrect username or password." });
    }
    if (admin.role === "unapproved") {
      return done(null, false, { message: "Account not approved yet" });
    }

    if (admin.status !== "active") {
      return done(null, false, { message: "Account is inactive or suspended" });
    }

    console.log("Authenticated admin", admin.username);
    return done(null, {
      _id: admin._id,
      username: admin.username,
      role: admin.role,
      status: admin.status,
      permissions: admin.permissions,
    });
  } catch (error) {
    return done(error);
  }
}

// Setup Passport
export default function setupPassport(passport) {
  passport.use(
    new LocalStrategy(
      { usernameField: "username", passwordField: "password" },
      verify
    )
  );

  passport.serializeUser((user, done) => {
    done(null, user._id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const admin = await Admins.findById(id);
      if (!admin || admin.role === "unapproved" || admin.status !== "active") {
        return done(null, false);
      }

      done(null, {
        _id: admin._id,
        username: admin.username,
        role: admin.role,
        status: admin.status,
      });
    } catch (error) {
      done(error);
    }
  });
}
