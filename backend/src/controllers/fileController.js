import { fileValidationService } from "../services/fileValidationService.js"

export async function validateFile(
    req,
    res,
    next
) {
    try {
        const result =
            await fileValidationService
                .validateFile(req.file)

        return res.status(200).json(result)
    } catch (error) {
        next(error)
    }
}