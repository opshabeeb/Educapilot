import session from "express-session";
import MongoStore from "connect-mongo";

export function handleSession(app, DB_URI) {
  // Create session store
  const store = MongoStore.create({
    mongoUrl: DB_URI,
    collectionName: "authSessionStore",
  });

  store.on("error", (error) => {
    console.error("Session store error:", error);
  });

  // Apply session middleware
  app.use(
    session({
      secret: "This is a secret", // change to your own secret
      resave: false, // don't save session if unmodified
      saveUninitialized: false, // don't create session until something stored
      store: store, // use MongoDB store
      cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
        httpOnly: true,
        secure: false, // set to true if using HTTPS
      },
    })
  );
}
