import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import fileRoutes from "./routes/fileRoutes.js"
import extensionRoutes from "./routes/extensionRoutes.js"

import {
    notFoundHandler,
    errorHandler,
} from "./middleware/errorHandler.js"

dotenv.config()

const app = express()

app.use(
    cors({
        origin:
            process.env.CLIENT_ORIGIN ||
            "http://localhost:5173",

        methods: [
            "GET",
            "POST",
            "PATCH",
            "DELETE",
        ],

        allowedHeaders: [
            "Content-Type",
        ],
    })
)

/*
 * express.json 함수는 반드시 ()를 붙여서
 * 실행해야 합니다.
 */
app.use(express.json())

app.get("/health", (req, res) => {
    return res.status(200).json({
        status: "ok",
        message:
            "Node.js CRUD API 서버가 정상 실행 중입니다.",
    })
})


app.use(
    "/api/files",
    fileRoutes
)

app.use(
    "/api/extensions",
    extensionRoutes
)

app.use(notFoundHandler)
app.use(errorHandler)

export default app