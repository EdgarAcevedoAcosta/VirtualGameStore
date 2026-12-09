CREATE TABLE `sesionesQr` (
    `codigoHash` CHAR(64) NOT NULL,
    `expiraEn` DATETIME(3) NOT NULL,
    `aprobadoPor` INTEGER NULL,
    `consumidoEn` DATETIME(3) NULL,

    INDEX `sesionesQr_expiraEn_idx`(`expiraEn`),
    PRIMARY KEY (`codigoHash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
