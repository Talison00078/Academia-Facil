
CREATE DATABASE IF NOT EXISTS academiafacil_uuid
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE academiafacil_uuid;

-- =========================================
-- 1. USUARIO
-- =========================================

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
    UNIQUE KEY uq_usuario_email (email)
) ENGINE=InnoDB;

-- =========================================
-- 2. ALUNO
-- =========================================

CREATE TABLE IF NOT EXISTS ALUNO (
    id_aluno CHAR(36) NOT NULL,
    id_usuario CHAR(36) NOT NULL,
    cpf VARCHAR(11) NOT NULL,
    data_nascimento DATE NOT NULL,

    PRIMARY KEY (id_aluno),
    UNIQUE KEY uq_aluno_usuario (id_usuario),
    UNIQUE KEY uq_aluno_cpf (cpf),

    CONSTRAINT fk_aluno_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES USUARIO(id_usuario)
) ENGINE=InnoDB;

-- =========================================
-- 3. PLANO
-- =========================================

CREATE TABLE IF NOT EXISTS PLANO (
    id_plano CHAR(36) NOT NULL,
    nome VARCHAR(255) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    duracao_meses INT NOT NULL,
    ativo TINYINT(1) NOT NULL DEFAULT 1,

    PRIMARY KEY (id_plano),

    CONSTRAINT chk_plano_duracao
        CHECK (duracao_meses > 0),

    CONSTRAINT chk_plano_valor
        CHECK (valor >= 0)
) ENGINE=InnoDB;

-- =========================================
-- 4. PROFISSIONAL
-- =========================================

CREATE TABLE IF NOT EXISTS PROFISSIONAL (
    id_profissional CHAR(36) NOT NULL,
    id_usuario CHAR(36) NOT NULL,
    cpf VARCHAR(11) NOT NULL,
    cargo VARCHAR(100) NOT NULL,
    tipo_profissional VARCHAR(100) NOT NULL,
    cref VARCHAR(30) NOT NULL,

    PRIMARY KEY (id_profissional),
    UNIQUE KEY uq_profissional_usuario (id_usuario),
    UNIQUE KEY uq_profissional_cpf (cpf),

    CONSTRAINT fk_profissional_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES USUARIO(id_usuario)
) ENGINE=InnoDB;

-- =========================================
-- 5. MATRICULA
-- =========================================

CREATE TABLE IF NOT EXISTS MATRICULA (
    id_matricula CHAR(36) NOT NULL,
    id_aluno CHAR(36) NOT NULL,
    id_plano CHAR(36) NOT NULL,
    data_matricula DATE NOT NULL,
    data_vencimento DATE NOT NULL,
    valor_contratado DECIMAL(10,2) NOT NULL,

    status ENUM(
        'ATIVA',
        'VENCIDA',
        'CANCELADA'
    ) NOT NULL DEFAULT 'ATIVA',

    id_aluno_ativo CHAR(36)
        GENERATED ALWAYS AS (
            CASE
                WHEN status = 'ATIVA' THEN id_aluno
                ELSE NULL
            END
        ) STORED,

    PRIMARY KEY (id_matricula),
    UNIQUE KEY uq_matricula_ativa (id_aluno_ativo),

    CONSTRAINT fk_matricula_aluno
        FOREIGN KEY (id_aluno)
        REFERENCES ALUNO(id_aluno),

    CONSTRAINT fk_matricula_plano
        FOREIGN KEY (id_plano)
        REFERENCES PLANO(id_plano),

    CONSTRAINT chk_matricula_datas
        CHECK (data_vencimento >= data_matricula),

    CONSTRAINT chk_matricula_valor
        CHECK (valor_contratado >= 0)
) ENGINE=InnoDB;

-- =========================================
-- 6. MENSALIDADE
-- =========================================

CREATE TABLE IF NOT EXISTS MENSALIDADE (
    id_mensalidade CHAR(36) NOT NULL,
    id_matricula CHAR(36) NOT NULL,
    competencia DATE NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    data_vencimento DATE NOT NULL,

    status ENUM(
        'PENDENTE',
        'PAGA',
        'VENCIDA',
        'CANCELADA'
    ) NOT NULL DEFAULT 'PENDENTE',

    PRIMARY KEY (id_mensalidade),

    CONSTRAINT fk_mensalidade_matricula
        FOREIGN KEY (id_matricula)
        REFERENCES MATRICULA(id_matricula),

    CONSTRAINT uq_mensalidade_competencia
        UNIQUE (id_matricula, competencia),

    CONSTRAINT chk_mensalidade_valor
        CHECK (valor >= 0),

    CONSTRAINT chk_mensalidade_competencia
        CHECK (DAYOFMONTH(competencia) = 1)
) ENGINE=InnoDB;

-- =========================================
-- 7. PAGAMENTO
-- =========================================

CREATE TABLE IF NOT EXISTS PAGAMENTO (
    id_pagamento CHAR(36) NOT NULL,
    id_mensalidade CHAR(36) NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    data_pagamento DATE NOT NULL,
    forma_pagamento ENUM(
        'PIX',
        'DINHEIRO',
        'CARTAO'
    ) NOT NULL,
    comprovante_url VARCHAR(255) DEFAULT NULL,

    PRIMARY KEY (id_pagamento),
    UNIQUE KEY uq_pagamento_mensalidade (id_mensalidade),

    CONSTRAINT fk_pagamento_mensalidade
        FOREIGN KEY (id_mensalidade)
        REFERENCES MENSALIDADE(id_mensalidade),

    CONSTRAINT chk_pagamento_valor
        CHECK (valor >= 0)
) ENGINE=InnoDB;

-- =========================================
-- 8. FICHA_TREINO
-- =========================================

CREATE TABLE IF NOT EXISTS FICHA_TREINO (
    id_ficha_treino CHAR(36) NOT NULL,
    id_aluno CHAR(36) NOT NULL,
    id_profissional CHAR(36) NOT NULL,
    data_criacao DATE NOT NULL,
    ativa BOOLEAN NOT NULL DEFAULT TRUE,

    PRIMARY KEY (id_ficha_treino),

    CONSTRAINT fk_ficha_aluno
        FOREIGN KEY (id_aluno)
        REFERENCES ALUNO(id_aluno),

    CONSTRAINT fk_ficha_profissional
        FOREIGN KEY (id_profissional)
        REFERENCES PROFISSIONAL(id_profissional)
) ENGINE=InnoDB;

-- =========================================
-- 9. ITEM_TREINO
-- =========================================

CREATE TABLE IF NOT EXISTS ITEM_TREINO (
    id_item_treino CHAR(36) NOT NULL,
    id_ficha_treino CHAR(36) NOT NULL,
    series INT NOT NULL,
    repeticoes INT NOT NULL,
    carga VARCHAR(50) NOT NULL,

    PRIMARY KEY (id_item_treino),

    CONSTRAINT fk_item_ficha
        FOREIGN KEY (id_ficha_treino)
        REFERENCES FICHA_TREINO(id_ficha_treino)
) ENGINE=InnoDB;

-- =========================================
-- 10. AGENDAMENTO
-- =========================================

CREATE TABLE IF NOT EXISTS AGENDAMENTO (
    id_agendamento CHAR(36) NOT NULL,
    id_profissional CHAR(36) NOT NULL,
    hora TIME NOT NULL,
    dias_semana JSON NOT NULL,
    tipo VARCHAR(100) NOT NULL,
    status ENUM('ATIVO','CANCELADO') NOT NULL DEFAULT 'ATIVO',
    vagas_disponiveis INT NOT NULL,
    capacidade INT NOT NULL,

    PRIMARY KEY (id_agendamento),

    CONSTRAINT fk_agendamento_profissional
        FOREIGN KEY (id_profissional)
        REFERENCES PROFISSIONAL(id_profissional)
) ENGINE=InnoDB;

-- =========================================
-- 11. RESERVA
-- =========================================

CREATE TABLE IF NOT EXISTS RESERVA (
    id_reserva CHAR(36) NOT NULL,
    id_agendamento CHAR(36) NOT NULL,
    id_aluno CHAR(36) NOT NULL,
    data_reserva DATE NOT NULL,
    status ENUM(
        'CONFIRMADA',
        'CANCELADA'
    ) NOT NULL DEFAULT 'CONFIRMADA',

    PRIMARY KEY (id_reserva),

    CONSTRAINT fk_reserva_agendamento
        FOREIGN KEY (id_agendamento)
        REFERENCES AGENDAMENTO(id_agendamento),

    CONSTRAINT fk_reserva_aluno
        FOREIGN KEY (id_aluno)
        REFERENCES ALUNO(id_aluno)
) ENGINE=InnoDB;

-- =========================================
-- 12. FREQUENCIA
-- =========================================

CREATE TABLE IF NOT EXISTS FREQUENCIA (
    id_frequencia CHAR(36) NOT NULL,
    id_reserva CHAR(36) NOT NULL,
    id_aluno CHAR(36) NOT NULL,
    data_frequencia DATE NOT NULL,
    hora TIME NOT NULL,

    PRIMARY KEY (id_frequencia),

    CONSTRAINT fk_frequencia_reserva
        FOREIGN KEY (id_reserva)
        REFERENCES RESERVA(id_reserva),

    CONSTRAINT fk_frequencia_aluno
        FOREIGN KEY (id_aluno)
        REFERENCES ALUNO(id_aluno)
) ENGINE=InnoDB;

-- =========================================
-- 13. AVISO
-- =========================================

CREATE TABLE IF NOT EXISTS AVISO (
    id_aviso CHAR(36) NOT NULL,
    titulo VARCHAR(150) NOT NULL,
    texto TEXT NOT NULL,
    destinatario VARCHAR(100) NOT NULL,
    data_publicacao DATE NOT NULL,

    PRIMARY KEY (id_aviso)
) ENGINE=InnoDB;

-- =========================================
-- 14. USUARIO_AVISO
-- =========================================

CREATE TABLE IF NOT EXISTS USUARIO_AVISO (
    id_usuario_aviso CHAR(36) NOT NULL,
    id_usuario CHAR(36) NOT NULL,
    id_aviso CHAR(36) NOT NULL,

    PRIMARY KEY (id_usuario_aviso),
    UNIQUE KEY uq_usuario_aviso (id_usuario, id_aviso),

    CONSTRAINT fk_usuario_aviso_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES USUARIO(id_usuario),

    CONSTRAINT fk_usuario_aviso_aviso
        FOREIGN KEY (id_aviso)
        REFERENCES AVISO(id_aviso)
) ENGINE=InnoDB;
