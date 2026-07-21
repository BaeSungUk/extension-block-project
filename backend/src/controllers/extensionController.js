import {
    extensionService,
} from "../services/extensionService.js"

export async function getExtensions(
    req,
    res,
    next
) {
    try {
        const result =
            await extensionService
                .getExtensions()

        return res
            .status(200)
            .json(result)
    } catch (error) {
        next(error)
    }
}

export async function updateFixedExtension(
    req,
    res,
    next
) {
    try {
        const { id } = req.params
        const { isBlocked } = req.body

        const updatedExtension =
            await extensionService
                .updateFixedExtension(
                    id,
                    isBlocked
                )

        return res.status(200).json({
            message:
                "고정 확장자 상태가 변경되었습니다.",

            fixedExtension:
                updatedExtension,
        })
    } catch (error) {
        next(error)
    }
}

export async function createCustomExtension(
    req,
    res,
    next
) {
    try {
        const { extension } = req.body

        const createdExtension =
            await extensionService
                .addCustomExtension(
                    extension
                )

        return res.status(201).json({
            message:
                "커스텀 확장자가 추가되었습니다.",

            customExtension:
                createdExtension,
        })
    } catch (error) {
        next(error)
    }
}

export async function deleteCustomExtension(
    req,
    res,
    next
) {
    try {
        const { id } = req.params

        await extensionService
            .deleteCustomExtension(id)

        return res.status(204).send()
    } catch (error) {
        next(error)
    }
}