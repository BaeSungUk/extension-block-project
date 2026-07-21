import { AppError } from "../errors/AppError.js"

import {
    extensionRepository,
} from "../repositories/extensionRepository.js"

const MAX_EXTENSION_LENGTH = 20
const MAX_CUSTOM_EXTENSION_COUNT = 200

export function normalizeExtension(value) {
    if (typeof value !== "string") {
        return ""
    }

    return value
        .trim()
        .toLowerCase()
        .replace(/^\.+/, "")
}

function parsePositiveId(value) {
    const id = Number(value)

    if (
        !Number.isInteger(id) ||
        id < 1
    ) {
        throw new AppError(
            400,
            "INVALID_ID",
            "올바른 ID를 입력해주세요."
        )
    }

    return id
}

export function createExtensionService(
    repository
) {
    return {
        async getExtensions() {
            const [
                fixedExtensions,
                customExtensions,
            ] = await Promise.all([
                repository.findAllFixed(),
                repository.findAllCustom(),
            ])

            return {
                fixedExtensions:
                    fixedExtensions.map(
                        (item) => ({
                            ...item,
                            isBlocked: Boolean(
                                item.isBlocked
                            ),
                        })
                    ),

                customExtensions,

                customCount:
                    customExtensions.length,

                customLimit:
                    MAX_CUSTOM_EXTENSION_COUNT,
            }
        },

        async updateFixedExtension(
            idValue,
            isBlocked
        ) {
            const id =
                parsePositiveId(idValue)

            if (
                typeof isBlocked !==
                "boolean"
            ) {
                throw new AppError(
                    400,
                    "INVALID_BLOCK_STATUS",
                    "isBlocked는 true 또는 false여야 합니다."
                )
            }

            const fixedExtension =
                await repository.findFixedById(
                    id
                )

            if (!fixedExtension) {
                throw new AppError(
                    404,
                    "FIXED_EXTENSION_NOT_FOUND",
                    "고정 확장자를 찾을 수 없습니다."
                )
            }

            await repository.updateFixed(
                id,
                isBlocked
            )

            return {
                ...fixedExtension,
                isBlocked,
            }
        },

        async addCustomExtension(
            rawExtension
        ) {
            const extension =
                normalizeExtension(
                    rawExtension
                )

            if (!extension) {
                throw new AppError(
                    400,
                    "EXTENSION_REQUIRED",
                    "확장자를 입력해주세요."
                )
            }

            if (
                extension.length >
                MAX_EXTENSION_LENGTH
            ) {
                throw new AppError(
                    400,
                    "EXTENSION_TOO_LONG",
                    `확장자는 최대 ${MAX_EXTENSION_LENGTH}자까지 입력할 수 있습니다.`
                )
            }

            if (
                !/^[a-z0-9]+$/.test(
                    extension
                )
            ) {
                throw new AppError(
                    400,
                    "INVALID_EXTENSION_FORMAT",
                    "확장자는 영문과 숫자만 입력할 수 있습니다."
                )
            }

            const [
                fixedExtension,
                customExtension,
            ] = await Promise.all([
                repository
                    .findFixedByExtension(
                        extension
                    ),

                repository
                    .findCustomByExtension(
                        extension
                    ),
            ])

            if (fixedExtension) {
                throw new AppError(
                    409,
                    "FIXED_EXTENSION_DUPLICATED",
                    "이미 고정 확장자에 존재하는 확장자입니다."
                )
            }

            if (customExtension) {
                throw new AppError(
                    409,
                    "CUSTOM_EXTENSION_DUPLICATED",
                    "이미 등록된 커스텀 확장자입니다."
                )
            }

            const customCount =
                await repository.countCustom()

            if (
                customCount >=
                MAX_CUSTOM_EXTENSION_COUNT
            ) {
                throw new AppError(
                    409,
                    "CUSTOM_EXTENSION_LIMIT_EXCEEDED",
                    `커스텀 확장자는 최대 ${MAX_CUSTOM_EXTENSION_COUNT}개까지 추가할 수 있습니다.`
                )
            }

            return await repository
                .createCustom(extension)
        },

        async deleteCustomExtension(
            idValue
        ) {
            const id =
                parsePositiveId(idValue)

            const affectedRows =
                await repository
                    .deleteCustom(id)

            if (affectedRows === 0) {
                throw new AppError(
                    404,
                    "CUSTOM_EXTENSION_NOT_FOUND",
                    "삭제할 커스텀 확장자를 찾을 수 없습니다."
                )
            }
        },
    }
}

export const extensionService =
    createExtensionService(
        extensionRepository
    )