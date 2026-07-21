import { AppError } from "../errors/AppError.js"

export function notFoundHandler(
    req,
    res
) {
    return res.status(404).json({
        code: "ROUTE_NOT_FOUND",
        message:
            "요청한 API 주소를 찾을 수 없습니다.",
    })
}

export function errorHandler(
    error,
    req,
    res,
    next
) {
    if (error instanceof AppError) {
        return res
            .status(error.statusCode)
            .json({
                code: error.code,
                message: error.message,
            })
    }

    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            code: "FILE_TOO_LARGE",
            message:
                "테스트 파일은 최대 5MB까지 선택할 수 있습니다.",
        })
    }

    if (error.code === "LIMIT_UNEXPECTED_FILE") {
        return res.status(400).json({
            code: "INVALID_FILE_FIELD",
            message:
                "올바른 파일 항목으로 요청해주세요.",
        })
    }

    if (
        error.type ===
        "entity.parse.failed"
    ) {
        return res.status(400).json({
            code: "INVALID_JSON",
            message:
                "올바른 JSON 형식으로 요청해주세요.",
        })
    }

    /*
     * 동시에 요청이 들어오거나
     * 서비스 중복 검사를 통과한 직후 다른 요청이
     * 먼저 저장한 경우 DB UNIQUE가 최종적으로 차단합니다.
     */
    if (
        error.code === "ER_DUP_ENTRY"
    ) {
        return res.status(409).json({
            code:
                "CUSTOM_EXTENSION_DUPLICATED",

            message:
                "이미 등록된 확장자입니다.",
        })
    }



    console.error(
        "처리되지 않은 서버 오류:",
        error
    )

    return res.status(500).json({
        code: "INTERNAL_SERVER_ERROR",
        message:
            "서버 처리 중 오류가 발생했습니다.",
    })
}
