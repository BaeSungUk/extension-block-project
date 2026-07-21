import express from "express"
import multer from "multer"

import {
    validateFile,
} from "../controllers/fileController.js"

const router = express.Router()

const upload = multer({
    /*
     * 파일을 디스크에 저장하지 않고
     * 메모리에서만 받은 뒤 버립니다.
     */
    storage: multer.memoryStorage(),
    defParamCharset: "utf8",
    limits: {
        files: 1,
        fileSize: 5 * 1024 * 1024,
    },
})

router.post(
    "/validate",
    upload.single("file"),
    validateFile
)

export default router