import { useState } from "react"

import {
    validateFile,
} from "../api/extensionApi.js"

function FileUploadTest() {
    const [
        selectedFile,
        setSelectedFile,
    ] = useState(null)

    const [
        validationResult,
        setValidationResult,
    ] = useState(null)

    const [
        errorMessage,
        setErrorMessage,
    ] = useState("")

    const [
        isValidating,
        setIsValidating,
    ] = useState(false)

    const handleFileChange = (event) => {
        const file =
            event.target.files?.[0] ?? null

        setSelectedFile(file)
        setValidationResult(null)
        setErrorMessage("")
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (!selectedFile) {
            setErrorMessage(
                "검사할 파일을 선택해주세요."
            )
            return
        }

        try {
            setIsValidating(true)
            setErrorMessage("")
            setValidationResult(null)

            const result =
                await validateFile(
                    selectedFile
                )

            setValidationResult(result)
        } catch (error) {
            setErrorMessage(error.message)
        } finally {
            setIsValidating(false)
        }
    }

    return (
        <section className="file-test-section">
            <div className="file-test-header">
                <h2 className="file-test-title">
                    파일 첨부 차단 테스트
                </h2>

                <p className="file-test-description">
                    현재 설정된 차단 확장자가
                    실제 첨부 과정에서 적용되는지
                    확인합니다.
                </p>
            </div>

            <form
                className="file-test-form"
                onSubmit={handleSubmit}
            >
                <label
                    className="file-test-label"
                    htmlFor="fileTestInput"
                >
                    테스트 파일
                </label>

                <div className="file-test-control">
                    <input
                        id="fileTestInput"
                        className="file-test-input"
                        type="file"
                        onChange={handleFileChange}
                    />

                    <button
                        className="file-test-button"
                        type="submit"
                        disabled={
                            !selectedFile ||
                            isValidating
                        }
                    >
                        {isValidating
                            ? "검사 중..."
                            : "첨부 테스트"}
                    </button>
                </div>
            </form>

            {selectedFile && (
                <div className="selected-file-information">
                    선택된 파일:{" "}
                    <strong>
                        {selectedFile.name}
                    </strong>
                </div>
            )}

            {errorMessage && (
                <div
                    className="file-test-result file-test-result-error"
                    role="alert"
                >
                    {errorMessage}
                </div>
            )}

            {validationResult && (
                <div
                    className={
                        validationResult.allowed
                            ? "file-test-result file-test-result-allowed"
                            : "file-test-result file-test-result-blocked"
                    }
                    role="status"
                >
                    <strong>
                        {validationResult.allowed
                            ? "첨부 가능"
                            : "첨부 차단"}
                    </strong>

                    <p>
                        {
                            validationResult.message
                        }
                    </p>

                    <dl className="file-result-detail">
                        <div>
                            <dt>파일명</dt>
                            <dd>
                                {
                                    validationResult.fileName
                                }
                            </dd>
                        </div>

                        <div>
                            <dt>확장자</dt>
                            <dd>
                                .
                                {
                                    validationResult.extension
                                }
                            </dd>
                        </div>
                    </dl>
                </div>
            )}
        </section>
    )
}

export default FileUploadTest