import prisma from "../src/models/prismaClient.js";
import CryptoUtils from "../src/utils/crypto/crypto.utils.js";
async function main() {
    const cryptoUtils = new CryptoUtils();
    const defaultAdminEmail = process.env.ADMIN_EMAIL || "admin@nexus.local";
    const defaultAdminPassword = process.env.ADMIN_PASSWORD || "NexusAdmin123!";
    console.log(`Checking for admin user: ${defaultAdminEmail}`);
    const existingAdmin = await prisma.user.findUnique({
        where: { email: defaultAdminEmail },
    });
    if (!existingAdmin) {
        const passwordHash = await cryptoUtils.hashPasswordScrypt(defaultAdminPassword);
        await prisma.user.create({
            data: {
                email: defaultAdminEmail,
                passwordHash,
                name: "Super Admin",
                role: "ADMIN",
                isEmailVerified: true,
            },
        });
        console.log(`Super Admin user created with email: ${defaultAdminEmail}`);
    }
    else {
        console.log("Super Admin user already exists.");
    }
}
main()
    .then(async () => {
    console.log("Seeding finished");
    await prisma.$disconnect();
})
    .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
});
