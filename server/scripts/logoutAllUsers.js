import "dotenv/config";
import { clerkClient } from "@clerk/express";

const logoutAllUsers = async () => {
  try {
    console.log("Starting logout for all users...");

    let userOffset = 0;
    let totalRevoked = 0;

    while (true) {
      const users = await clerkClient.users.getUserList({
        limit: 500,
        offset: userOffset,
      });

      for (const user of users.data) {
        let sessionOffset = 0;

        while (true) {
          const sessions = await clerkClient.sessions.getSessionList({
            userId: user.id,
            status: "active",
            limit: 500,
            offset: sessionOffset,
          });

          for (const session of sessions.data) {
            await clerkClient.sessions.revokeSession(session.id);
            totalRevoked++;
          }

          sessionOffset += sessions.data.length;

          if (
            sessions.data.length === 0 ||
            sessionOffset >= sessions.totalCount
          ) {
            break;
          }
        }
      }

      userOffset += users.data.length;

      if (users.data.length === 0 || userOffset >= users.totalCount) {
        break;
      }
    }

    console.log("================================");
    console.log("All active sessions revoked.");
    console.log("Total sessions logged out:", totalRevoked);
    console.log("================================");
  } catch (error) {
    console.error("Logout failed:", error);
    process.exitCode = 1;
  }
};

logoutAllUsers();

// for logging out command
// node scripts/logoutAllUsers.js
