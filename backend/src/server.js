import dotenv from "dotenv"

import app from "./app.js"

import {
    checkDatabaseConnection,
} from "./config/db.js"

dotenv.config()

const PORT =
    Number(process.env.PORT) || 5000

async function startServer() {
    try {
        await checkDatabaseConnection()

        app.listen(PORT,  "0.0.0.0", () => {
            console.log(
                `서버 실행 중: http://localhost:${PORT}`
            )
        })
    } catch (error) {
        console.error(
            "서버 시작 실패:",
            error.message
        )

        process.exit(1)
    }
}

startServer()