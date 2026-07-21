const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api"

async function request(url, options = {}) {
    const isFormData =
        options.body instanceof FormData

    const response = await fetch(
        `${API_BASE_URL}${url}`,
        {
            ...options,
            headers: {
                ...(
                    isFormData
                        ? {}
                        : {
                              "Content-Type":
                                  "application/json",
                          }
                ),
                ...options.headers,
            },
        }
    )

    if (response.status === 204) {
        return null
    }

    const contentType =
        response.headers.get("content-type")

    const data =
        contentType?.includes(
            "application/json"
        )
            ? await response.json()
            : null

    if (!response.ok) {
        throw new Error(
            data?.message ||
                "서버 요청 처리 중 오류가 발생했습니다."
        )
    }

    return data
}

export async function getExtensions() {
    return request("/extensions")
}

export async function updateFixedExtension(
    id,
    isBlocked
) {
    return request(
        `/extensions/fixed/${id}`,
        {
            method: "PATCH",
            body: JSON.stringify({
                isBlocked,
            }),
        }
    )
}

export async function createCustomExtension(
    extension
) {
    return request(
        "/extensions/custom",
        {
            method: "POST",
            body: JSON.stringify({
                extension,
            }),
        }
    )
}

export async function deleteCustomExtension(id) {
    return request(
        `/extensions/custom/${id}`,
        {
            method: "DELETE",
        }
    )
}

export async function validateFile(file) {
    const formData = new FormData()

    formData.append("file", file)

    return request("/files/validate", {
        method: "POST",
        body: formData,
    })
}