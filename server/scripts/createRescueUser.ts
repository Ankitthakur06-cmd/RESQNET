/**
 * Optional local CLI for provisioning a rescue-team account.
 *
 * Usage:
 *   npm run provision:rescue -- --name "Jane Doe" --email jane@resqnet.dev  *     --password "at-least-8-chars" --team-number "RESQ-001" [--phone "+91..."]
 */
import bcrypt from "bcryptjs";
import { prisma } from "../src/config/prisma.js";

function parseArgs(): { name: string; email: string; password: string; teamNumber: string; phone?: string } {
  const args = process.argv.slice(2);
  const get = (flag: string): string | undefined => {
    const idx = args.indexOf(flag);
    return idx === -1 ? undefined : args[idx + 1];
  };

  const name = get("--name");
  const email = get("--email");
  const password = get("--password");
  const teamNumber = get("--team-number");
  const phone = get("--phone");

  if (!name || !email || !password || !teamNumber) {
    console.error(
      'Usage: npm run provision:rescue -- --name "Jane Doe" --email jane@resqnet.dev --password "at-least-8-chars" --team-number "RESQ-001" [--phone "+91..."]',
    );
    process.exit(1);
  }
  if (password.length < 8) {
    console.error("Password must be at least 8 characters.");
    process.exit(1);
  }

  return { name, email, password, teamNumber, phone };
}

async function main(): Promise<void> {
  const { name, email, password, teamNumber, phone } = parseArgs();

  const existingEmail = await prisma.user.findUnique({ where: { email } });
  if (existingEmail) {
    console.error(`A user with email ${email} already exists (role: ${existingEmail.role}).`);
    process.exit(1);
  }

  const existingTeam = await prisma.user.findUnique({ where: { teamNumber } });
  if (existingTeam) {
    console.error(`Team Number ${teamNumber} is already registered.`);
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: { name, email, passwordHash, role: "RESCUE_TEAM", phone, teamNumber },
  });

  console.log(`Created RESCUE_TEAM account: ${user.email} (Team Number: ${user.teamNumber})`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
