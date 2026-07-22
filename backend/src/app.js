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

const allowedOrigins = [
  "http://localhost:5173",
  process.env.CLIENT_URL,
].filter(Boolean)

app.use(
    cors({
        origin(origin, callback) {
            // Postman, 서버 간 요청처럼 origin이 없는 경우 허용
            if (!origin || allowedOrigins.includes(origin)) {
                callback(null, true)
                return
            }

            callback(new Error("허용되지 않은 요청 주소입니다."))
        },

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