import test from "node:test"
import assert from "node:assert/strict"

import {
    extractExtension,
    createFileValidationService,
} from "../src/services/fileValidationService.js"

function createFakeRepository(overrides = {}) {
    return {
        findFixedByExtension: async () => null,
        findCustomByExtension: async () => null,
        ...overrides,
    }
}

test("여러 개의 점이 있는 파일은 마지막 확장자를 추출한다", () => {
    assert.equal(
        extractExtension("archive.tar.exe"),
        "exe"
    )
})

test("대문자 확장자를 소문자로 변환한다", () => {
    assert.equal(
        extractExtension("REPORT.EXE"),
        "exe"
    )
})

test(".env 파일은 env 확장자로 처리한다", () => {
    assert.equal(
        extractExtension(".env"),
        "env"
    )
})

test("체크된 고정 확장자는 차단한다", async () => {
    const repository = createFakeRepository({
        findFixedByExtension: async () => ({
            id: 1,
            extension: "exe",
            isBlocked: 1,
        }),
    })

    const service =
        createFileValidationService(repository)

    const result = await service.validateFile({
        originalname: "program.exe",
    })

    assert.equal(result.allowed, false)
    assert.equal(result.extension, "exe")
    assert.equal(result.blockType, "fixed")
})

test("체크되지 않은 고정 확장자는 허용한다", async () => {
    const repository = createFakeRepository({
        findFixedByExtension: async () => ({
            id: 1,
            extension: "exe",
            isBlocked: 0,
        }),
    })

    const service =
        createFileValidationService(repository)

    const result = await service.validateFile({
        originalname: "program.exe",
    })

    assert.equal(result.allowed, true)
})

test("등록된 커스텀 확장자는 차단한다", async () => {
    const repository = createFakeRepository({
        findCustomByExtension: async () => ({
            id: 1,
            extension: "sh",
        }),
    })

    const service =
        createFileValidationService(repository)

    const result = await service.validateFile({
        originalname: "install.sh",
    })

    assert.equal(result.allowed, false)
    assert.equal(result.blockType, "custom")
})