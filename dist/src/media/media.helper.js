import prisma from "../models/prismaClient.js";
export class MediaHelper {
    async bulkCreate(userId, validItems) {
        const dataToInsert = validItems.map((item) => (Object.assign(Object.assign({}, item), { userId })));
        const result = await prisma.mediaItem.createMany({
            data: dataToInsert,
            skipDuplicates: true,
        });
        return result;
    }
}
export const mediaHelper = new MediaHelper();
