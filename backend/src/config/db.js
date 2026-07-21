import mysql from "mysql2/promise"
import dotenv from "dotenv"

dotenv.config()

const requiredEnvironmentVariables = [
    "DB_HOST",
    "DB_USER",
    "DB_NAME",
]

for (
    const variableName
    of requiredEnvironmentVariables
) {
    if (!process.env[variableName]) {
        throw new Error(
            `${variableName} 환경변수가 필요합니다.`
        )
    }
}

export const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password:
        process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    charset: "utf8mb4",
})

export async function checkDatabaseConnection() {
    const connection =
        await pool.getConnection()

    try {
        await connection.ping()
        console.log("MySQL 연결 성공")
    } finally {
        connection.release()
    }
}