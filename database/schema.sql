-- 데이터베이스 생성
CREATE DATABASE IF NOT EXISTS extension_block_db CHARACTER
SET
    utf8mb4 COLLATE utf8mb4_unicode_ci;

USE extension_block_db;

-- =====================================================
-- 고정 확장자 테이블
-- bat, cmd, com, cpl, exe, scr, js의 체크 상태를 관리
-- =====================================================
CREATE TABLE
    IF NOT EXISTS fixed_extensions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, -- 고정 확장자 번호
        extension VARCHAR(20)              -- bat, cmd, exe 등의 확장자
        CHARACTER
        SET
            ascii COLLATE ascii_general_ci NOT NULL,
            is_blocked BOOLEAN NOT NULL DEFAULT TRUE, -- 체크 여부
            display_order TINYINT UNSIGNED NOT NULL,    -- 화면 출력 순서
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, -- 최초 생성 날짜
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- 마지막 수정 날짜
            PRIMARY KEY (id),
            CONSTRAINT uq_fixed_extensions_extension UNIQUE (extension),
            CONSTRAINT uq_fixed_extensions_display_order UNIQUE (display_order)
    ) ENGINE = InnoDB;

-- =====================================================
-- 커스텀 확장자 테이블
-- 사용자가 직접 추가한 확장자를 관리
-- =====================================================
CREATE TABLE
    IF NOT EXISTS custom_extensions (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,     -- 커스텀 확장자의 고유 번호
        extension VARCHAR(20) CHARACTER                 -- 사용자가 추가한 확장자
        SET
            ascii COLLATE ascii_general_ci NOT NULL,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, --추가 날짜
            PRIMARY KEY (id),
            CONSTRAINT uq_custom_extensions_extension UNIQUE (extension)
    ) ENGINE = InnoDB;

-- =====================================================
-- 고정 확장자 초기 데이터
-- INSERT IGNORE를 사용해 중복 실행해도 오류가 발생하지 않도록 처리
-- =====================================================
INSERT IGNORE INTO fixed_extensions (extension, is_blocked, display_order)
VALUES
    ('bat', FALSE, 1),
    ('cmd', FALSE, 2),
    ('com', FALSE, 3),
    ('cpl', FALSE, 4),
    ('exe', FALSE, 5),
    ('scr', FALSE, 6),
    ('js', FALSE, 7);