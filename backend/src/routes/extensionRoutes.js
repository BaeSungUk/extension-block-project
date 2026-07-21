import express from "express"

import {
    getExtensions,
    updateFixedExtension,
    createCustomExtension,
    deleteCustomExtension,
} from "../controllers/extensionController.js"

const router = express.Router()

router.get(
    "/",
    getExtensions
)

router.patch(
    "/fixed/:id",
    updateFixedExtension
)

router.post(
    "/custom",
    createCustomExtension
)

router.delete(
    "/custom/:id",
    deleteCustomExtension
)

export default router