CREATE DATABASE IF NOT EXISTS academia_facil
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE academia_facil;

CREATE TABLE IF NOT EXISTS PLANO (
  id_plano CHAR(36) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  valor DECIMAL(10, 2) NOT NULL,
  duracao_meses INT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (id_plano),
  CONSTRAINT chk_plano_valor CHECK (valor >= 0),
  CONSTRAINT chk_plano_duracao CHECK (duracao_meses > 0)
);

CREATE TABLE IF NOT EXISTS USUARIO (
  id_usuario CHAR(36) NOT NULL,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  senha_hash VARCHAR(255) NOT NULL,
  telefone VARCHAR(20) NOT NULL,
  perfil ENUM(
    'ADMIN',
    'GERENTE',
    'FUNCIONARIO',
    'INSTRUTOR',
    'ALUNO'
  ) NOT NULL DEFAULT 'ALUNO',

  PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuario_email UNIQUE (email)
);