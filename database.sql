-- Script de creación de la base de datos de la Escuela de Música Armonía
CREATE DATABASE IF NOT EXISTS escuela_musica
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE escuela_musica;

CREATE TABLE IF NOT EXISTS instrumentos (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nombre    VARCHAR(150) NOT NULL,
  categoria VARCHAR(100) NOT NULL,
  marca     VARCHAR(100) NOT NULL,
  anio      INT NOT NULL,
  cantidad  INT NOT NULL
);
