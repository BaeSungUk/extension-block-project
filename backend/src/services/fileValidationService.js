import { AppError } from "../errors/AppError.js"
import { extensionRepository } from "../repositories/extensionRepository.js"

/*
 * 파일명에서 마지막 확장자를 추출합니다.
 *
 * REPORT.EXE       → exe
 * archive.tar.exe  → exe
 * .env             → env
 * file             → ""
 * file.            → ""
 */
export function extractExtension(fileName) {
    if (typeof fileName !== "string") {
        return ""
    }

    const normalizedFileName = fileName
        .trim()
        .replaceAll("\\", "/")

    const baseName =
        normalizedFileName.split("/").pop()

    if (!baseName || baseName.endsWith(".")) {
        return ""
    }

    const lastDotIndex =
        baseName.lastIndexOf(".")

    if (lastDotIndex === -1) {
        return ""
    }

    const extension = baseName
        .slice(lastDotIndex + 1)
        .trim()
        .toLowerCase()

    if (!/^[a-z0-9]+$/.test(extension)) {
        return ""
    }

    return extension
}

export function createFileValidationService(repository) {
    return {
        async validateFile(file) {
            if (!file) {
                throw new AppError(
                    400,
                    "FILE_REQUIRED",
                    "검사할 파일을 선택해주세요."
                )
            }

            const fileName = file.originalname
            const extension =
                extractExtension(fileName)

            if (!extension) {
                throw new AppError(
                    400,
                    "FILE_EXTENSION_REQUIRED",
                    "파일 확장자를 확인할 수 없습니다."
                )
            }

            const [
                fixedExtension,
                customExtension,
            ] = await Promise.all([
                repository.findFixedByExtension(
                    extension
                ),
                repository.findCustomByExtension(
                    extension
                ),
            ])

            const isFixedBlocked =
                Boolean(
                    fixedExtension?.isBlocked
                )

            const isCustomBlocked =
                Boolean(customExtension)

            if (isFixedBlocked) {
                return {
                    allowed: false,
                    fileName,
                    extension,
                    blockType: "fixed",
                    message:
                        `.${extension} 확장자는 고정 차단 확장자입니다.`,
                }
            }

            if (isCustomBlocked) {
                return {
                    allowed: false,
                    fileName,
                    extension,
                    blockType: "custom",
                    message:
                        `.${extension} 확장자는 커스텀 차단 확장자입니다.`,
                }
            }

            return {
                allowed: true,
                fileName,
                extension,
                blockType: null,
                message:
                    `${fileName} 파일을 첨부할 수 있습니다.`,
            }
        },
    }
}

export const fileValidationService =
    createFileValidationService(
        extensionRepository
    )