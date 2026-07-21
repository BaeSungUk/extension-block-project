import test from "node:test"
import assert from "node:assert/strict"

import {
    createExtensionService,
} from "../src/services/extensionService.js"

function createFakeRepository(overrides = {}) {
    return {
        findAllFixed: async () => [],
        findAllCustom: async () => [],
        findFixedById: async () => null,
        findFixedByExtension: async () => null,
        findCustomByExtension: async () => null,
        countCustom: async () => 0,

        updateFixed: async () => undefined,

        createCustom: async (extension) => ({
            id: 1,
            extension,
        }),

        deleteCustom: async () => 1,

        ...overrides,
    }
}

test("커스텀 확장자의 공백, 대문자, 앞쪽 점을 정규화한다", async () => {
    let savedExtension = null

    const repository = createFakeRepository({
        createCustom: async (extension) => {
            savedExtension = extension

            return {
                id: 1,
                extension,
            }
        },
    })

    const service =
        createExtensionService(repository)

    const result =
        await service.addCustomExtension(" .SH ")

    assert.equal(savedExtension, "sh")
    assert.equal(result.extension, "sh")
})

test("20자를 초과한 확장자는 거부한다", async () => {
    const repository = createFakeRepository()
    const service =
        createExtensionService(repository)

    const extension = "a".repeat(21)

    await assert.rejects(
        () =>
            service.addCustomExtension(
                extension
            ),
        (error) => {
            assert.equal(
                error.code,
                "EXTENSION_TOO_LONG"
            )

            return true
        }
    )
})

test("고정 확장자와 중복되는 값은 거부한다", async () => {
    const repository = createFakeRepository({
        findFixedByExtension: async () => ({
            id: 1,
            extension: "exe",
        }),
    })

    const service =
        createExtensionService(repository)

    await assert.rejects(
        () =>
            service.addCustomExtension("exe"),
        (error) => {
            assert.equal(
                error.code,
                "FIXED_EXTENSION_DUPLICATED"
            )

            return true
        }
    )
})

test("이미 등록된 커스텀 확장자는 거부한다", async () => {
    const repository = createFakeRepository({
        findCustomByExtension: async () => ({
            id: 1,
            extension: "sh",
        }),
    })

    const service =
        createExtensionService(repository)

    await assert.rejects(
        () =>
            service.addCustomExtension("SH"),
        (error) => {
            assert.equal(
                error.code,
                "CUSTOM_EXTENSION_DUPLICATED"
            )

            return true
        }
    )
})

test("커스텀 확장자가 200개이면 추가를 거부한다", async () => {
    const repository = createFakeRepository({
        countCustom: async () => 200,
    })

    const service =
        createExtensionService(repository)

    await assert.rejects(
        () =>
            service.addCustomExtension("zip"),
        (error) => {
            assert.equal(
                error.code,
                "CUSTOM_EXTENSION_LIMIT_EXCEEDED"
            )

            return true
        }
    )
})