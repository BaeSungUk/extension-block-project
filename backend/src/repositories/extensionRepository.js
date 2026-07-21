import { pool } from "../config/db.js"

export const extensionRepository = {
    async findAllFixed() {
        const [rows] = await pool.execute(`
            SELECT
                id,
                extension,
                is_blocked AS isBlocked,
                display_order AS displayOrder
            FROM fixed_extensions
            ORDER BY display_order ASC
        `)

        return rows
    },

    async findAllCustom() {
        const [rows] = await pool.execute(`
            SELECT
                id,
                extension,
                created_at AS createdAt
            FROM custom_extensions
            ORDER BY id ASC
        `)

        return rows
    },

    async findFixedById(id) {
        const [rows] = await pool.execute(
            `
                SELECT
                    id,
                    extension,
                    is_blocked AS isBlocked,
                    display_order AS displayOrder
                FROM fixed_extensions
                WHERE id = ?
            `,
            [id]
        )

        return rows[0] ?? null
    },

    async findFixedByExtension(extension) {
        const [rows] = await pool.execute(
            `
            SELECT
                id,
                extension,
                is_blocked AS isBlocked
            FROM fixed_extensions
            WHERE extension = ?
        `,
            [extension]
        )

        return rows[0] ?? null
    },

    async updateFixed(
        id,
        isBlocked
    ) {
        await pool.execute(
            `
                UPDATE fixed_extensions
                SET is_blocked = ?
                WHERE id = ?
            `,
            [isBlocked, id]
        )
    },

    async findCustomByExtension(
        extension
    ) {
        const [rows] = await pool.execute(
            `
                SELECT
                    id,
                    extension,
                    created_at AS createdAt
                FROM custom_extensions
                WHERE extension = ?
            `,
            [extension]
        )

        return rows[0] ?? null
    },

    async countCustom() {
        const [rows] = await pool.execute(`
            SELECT COUNT(*) AS count
            FROM custom_extensions
        `)

        return Number(rows[0].count)
    },

    async createCustom(extension) {
        const [result] = await pool.execute(
            `
                INSERT INTO custom_extensions (
                    extension
                )
                VALUES (?)
            `,
            [extension]
        )

        return {
            id: result.insertId,
            extension,
        }
    },

    async deleteCustom(id) {
        const [result] = await pool.execute(
            `
                DELETE FROM custom_extensions
                WHERE id = ?
            `,
            [id]
        )

        return result.affectedRows
    },
}