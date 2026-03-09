import { z } from "zod";
import { BaseValidator } from "../common/base.validator.js";
export const mediaItemSchema = z.object({
    title: z.string().min(1, "Title is required"),
    type: z.enum(["ANIME", "MOVIE", "SERIES", "BOOK", "MANGA", "GAME"]),
    status: z.enum(["PLANNING", "WATCHING", "READING", "COMPLETED", "DROPPED"]).optional().default("PLANNING"),
    rating: z.coerce.number().min(1).max(10).optional().nullable(),
    review: z.string().optional().nullable(),
    coverUrl: z.string().url("Invalid URL for cover").optional().nullable(),
    totalUnits: z.coerce.number().int().min(1).optional().nullable(),
    currentUnit: z.coerce.number().int().min(0).optional().default(0),
});
export const bulkMediaItemSchema = z.array(mediaItemSchema);
class MediaValidator extends BaseValidator {
    constructor() {
        super({
            bulkUpload: z.object({
                items: bulkMediaItemSchema
            })
        });
    }
    getBulkSchema() {
        return bulkMediaItemSchema;
    }
}
export const mediaValidator = new MediaValidator();
