import FileUploadTest from "./components/FileUploadTest.jsx"
import { useEffect, useRef, useState } from "react"
import "./App.css"
import {
  getExtensions,
  updateFixedExtension,
  createCustomExtension,
  deleteCustomExtension,
} from "./api/extensionApi.js"

const MAX_EXTENSION_LENGTH = 20
const DEFAULT_CUSTOM_LIMIT = 200

function App() {
  const [fixedExtensions, setFixedExtensions] = useState([])
  const [customExtensions, setCustomExtensions] = useState([])
  const [customLimit, setCustomLimit] = useState(DEFAULT_CUSTOM_LIMIT)
  const [extensionInput, setExtensionInput] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const customExtensionRefs = useRef(new Map())
  /*
   * 입력값 정규화
   * " SH " → "sh"
   * ".exe" → "exe"
   */
  const normalizeExtension = (value) => {
    return value.trim().toLowerCase().replace(/^\.+/, "")
  }

  /*
   * 첫 화면이 열릴 때 Express API에서
   * MySQL에 저장된 확장자 목록을 가져옵니다.
   */
  useEffect(() => {
    const loadExtensions = async () => {
      try {
        setIsLoading(true)
        setErrorMessage("")

        const data = await getExtensions()

        setFixedExtensions(data.fixedExtensions)
        setCustomExtensions(data.customExtensions)
        setCustomLimit(data.customLimit ?? DEFAULT_CUSTOM_LIMIT)
      } catch (error) {
        setErrorMessage(error.message)
      } finally {
        setIsLoading(false)
      }
    }

    loadExtensions()
  }, [])

  const handleInputChange = (event) => {
    setExtensionInput(event.target.value)
    setErrorMessage("")
  }

  /*
   * 고정 확장자 체크 상태 변경
   * 1. 사용자가 체크
   * 2. Express PATCH API 호출
   * 3. Express가 MySQL 수정
   * 4. 성공한 데이터를 React에 반영
   */
  const handleFixedExtensionChange = async (targetExtension) => {
    const nextBlockedState = !targetExtension.isBlocked

    /*
     * API 요청 중 같은 체크박스를
     * 여러 번 누르는 것을 막습니다.
     */
    setFixedExtensions((previousExtensions) =>
      previousExtensions.map((item) =>
        item.id === targetExtension.id
          ? { ...item, isUpdating: true }
          : item
      )
    )

    setErrorMessage("")

    try {
      const data = await updateFixedExtension(
        targetExtension.id,
        nextBlockedState
      )

      setFixedExtensions((previousExtensions) =>
        previousExtensions.map((item) =>
          item.id === targetExtension.id
            ? { ...data.fixedExtension, isUpdating: false }
            : item
        )
      )
    } catch (error) {
      /*
       * 실패하면 기존 체크 상태를 그대로 유지합니다.
       */
      setFixedExtensions((previousExtensions) =>
        previousExtensions.map((item) =>
          item.id === targetExtension.id
            ? { ...item, isUpdating: false }
            : item
        )
      )

      alert(error.message)
    }
  }

  const validateCustomExtension = (rawValue) => {
    const normalizedExtension = normalizeExtension(rawValue)

    if (!normalizedExtension) {
      return {
        extension: "",
        error: "확장자를 입력해주세요.",
      }
    }

    if (normalizedExtension.length > MAX_EXTENSION_LENGTH) {
      return {
        extension: normalizedExtension,
        error: `확장자는 최대 ${MAX_EXTENSION_LENGTH}자까지 입력할 수 있습니다.`,
      }
    }

    if (!/^[a-z0-9]+$/.test(normalizedExtension)) {
      return {
        extension: normalizedExtension,
        error: "확장자는 영문과 숫자만 입력할 수 있습니다.",
      }
    }

    return {
      extension: normalizedExtension,
      error: "",
    }
  }

  /*
   * 커스텀 확장자 추가
   */
  const handleAddCustomExtension = async (event) => {
    event.preventDefault()

    if (isSubmitting) {
      return
    }

    const { extension, error } = validateCustomExtension(extensionInput)

    if (error) {
      alert(error)
      return
    }

    if (customExtensions.length >= customLimit) {
      alert(
        `커스텀 확장자는 최대 ${customLimit}개까지 추가할 수 있습니다.`
      )
      return
    }

    try {
      setIsSubmitting(true)
      setErrorMessage("")

      const data = await createCustomExtension(extension)

      setCustomExtensions((previousExtensions) => [
        ...previousExtensions,
        data.customExtension,
      ])

      setExtensionInput("")
    } catch (error) {
      /*
       * 중복 여부의 최종 판단은
       * Express 백엔드가 담당합니다.
       */
      alert(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  /*
   * 커스텀 확장자 삭제
   */
  const handleDeleteCustomExtension = async (targetId) => {
    if (deletingId !== null) {
      return
    }

    try {
      setDeletingId(targetId)
      setErrorMessage("")

      await deleteCustomExtension(targetId)

      /*
       * DB 삭제에 성공한 뒤
       * 화면에서도 제거합니다.
       */
      setCustomExtensions((previousExtensions) =>
        previousExtensions.filter((item) => item.id !== targetId)
      )
      return true
    } catch (error) {
      alert(error.message)
      return false
    } finally {
      setDeletingId(null)
    }
  }

  const handleDeleteCustomExtensionByInput = async () => {
    const { extension, error } = validateCustomExtension(extensionInput)

    if (error) {
      alert(error)
      return
    }

    const targetExtension = customExtensions.find(
      (item) => item.extension.toLowerCase() === extension
    )

    if (!targetExtension) {
      alert(
        `.${extension} 확장자는 커스텀 목록에 없습니다.`
      )
      return
    }

    const isDeleted =
      await handleDeleteCustomExtension(
        targetExtension.id
      )

    if (isDeleted) {
      setExtensionInput("")
    }
  }

  const normalizedExtensionInput = normalizeExtension(extensionInput)
  const normalizedInputLength = normalizedExtensionInput.length
  const isCustomLimitReached = customExtensions.length >= customLimit

  const matchingCustomExtension = customExtensions.find(
    (item) =>
      item.extension.trim().toLowerCase() ===
      normalizedExtensionInput
  )

  const matchingCustomExtensionId =
    matchingCustomExtension?.id ?? null

  /*
   * 입력한 확장자가 목록에 있으면
   * 해당 확장자가 보이는 위치로 자동 이동합니다.
   */
  useEffect(() => {
    if (matchingCustomExtensionId === null) {
      return
    }

    const matchingElement =
      customExtensionRefs.current.get(
        matchingCustomExtensionId
      )

    matchingElement?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "nearest",
    })
  }, [matchingCustomExtensionId])

  if (isLoading) {
    return (
      <main className="page">
        <section className="extension-card">
          <p className="loading-message">
            확장자 정보를 불러오는 중입니다.
          </p>
        </section>
      </main>
    )
  }

  return (
    <main className="page">
      <section className="extension-card">
        <header className="extension-header">
          <h1 className="extension-title">
            <span className="title-icon" aria-hidden="true">◎</span>
            파일 확장자 차단
          </h1>

          <p className="extension-description">
            파일 확장자에 따라 특정 형식의 파일을 첨부하거나 전송하지
            못하도록 제한
          </p>
        </header>

        {errorMessage && (
          <div className="global-error-message" role="alert">
            {errorMessage}
          </div>
        )}

        <div className="setting-row">
          <h2 className="setting-label">고정 확장자</h2>

          <div className="fixed-extension-list">
            {fixedExtensions.map((item) => (
              <label className="checkbox-item" key={item.id}>
                <input
                  type="checkbox"
                  checked={item.isBlocked}
                  disabled={item.isUpdating}
                  onChange={() =>
                    handleFixedExtensionChange(item)
                  }
                />
                <span>{item.extension}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="setting-row custom-setting-row">
          <h2 className="setting-label">커스텀 확장자</h2>

          <div className="custom-extension-section">
            <form
              className="extension-form"
              onSubmit={handleAddCustomExtension}
            >
              <label
                className="sr-only"
                htmlFor="customExtension"
              >
                커스텀 확장자 입력
              </label>

              <input
                id="customExtension"
                className="extension-input"
                type="text"
                value={extensionInput}
                onChange={handleInputChange}
                placeholder="확장자 입력"
                maxLength={MAX_EXTENSION_LENGTH}
                disabled={
                  isSubmitting ||
                  deletingId !== null
                }
                autoComplete="off"
              />

              <button
                className="add-button"
                type="submit"
                disabled={
                  isSubmitting || isCustomLimitReached
                }
              >
                {isSubmitting ? "추가 중..." : "+ 추가"}
              </button>

              <button
                className="input-delete-button"
                type="button"
                onClick={
                  handleDeleteCustomExtensionByInput
                }
                disabled={
                  isSubmitting ||
                  deletingId !== null ||
                  !extensionInput.trim()
                }
              >
                {deletingId !== null
                  ? "삭제 중..."
                  : "− 삭제"}
              </button>
            </form>

            <div className="input-information">
              <span className="help-message">
                영문과 숫자로 최대 {MAX_EXTENSION_LENGTH}자까지
                입력할 수 있습니다.
              </span>

              <span className="input-length">
                {normalizedInputLength}/{MAX_EXTENSION_LENGTH}
              </span>
            </div>

            <div className="custom-extension-box">
              <div className="custom-count">
                {customExtensions.length}/{customLimit}
              </div>

              {customExtensions.length === 0 ? (
                <p className="empty-message">
                  등록된 커스텀 확장자가 없습니다.
                </p>
              ) : (
                <ul className="custom-extension-list">
                  {customExtensions.map((item) => {
                    const isInputMatch =
                      matchingCustomExtensionId === item.id

                    return (
                      <li
                        key={item.id}
                        ref={(element) => {
                          if (element) {
                            customExtensionRefs.current.set(
                              item.id,
                              element
                            )
                          } else {
                            customExtensionRefs.current.delete(
                              item.id
                            )
                          }
                        }}
                        className={`extension-chip ${isInputMatch ? "input-match" : ""
                          }`}
                      >
                        <span>{item.extension}</span>

                        <button
                          type="button"
                          className="delete-button"
                          disabled={deletingId === item.id}
                          onClick={() =>
                            handleDeleteCustomExtension(item.id)
                          }
                          aria-label={`${item.extension} 확장자 삭제`}
                        >
                          {deletingId === item.id ? "…" : "×"}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
        <hr />
        <FileUploadTest />
      </section>
    </main>
  )
}

export default App