import prisma from "../models/prismaClient.js";

export class MediaHelper {
  public async bulkCreate(userId: string, validItems: any[]) {
     const dataToInsert = validItems.map((item) => ({
        ...item,
        userId,
     }));
     
     const result = await prisma.mediaItem.createMany({
        data: dataToInsert,
        skipDuplicates: true,
     });
     
     return result;
  }
}

export const mediaHelper = new MediaHelper();
