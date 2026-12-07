CREATE TABLE IF NOT EXISTS ALUNO (
    id_aluno CHAR(36) NOT NULL,
    id_usuario CHAR(36) NOT NULL,
    cpf VARCHAR(11) NOT NULL,
    data_nascimento DATE NOT NULL,

    PRIMARY KEY (id_aluno),

    CONSTRAINT uq_aluno_usuario
        UNIQUE (id_usuario),

    CONSTRAINT uq_aluno_cpf
        UNIQUE (cpf),

    CONSTRAINT fk_aluno_usuario
        FOREIGN KEY (id_usuario)
        REFERENCES USUARIO(id_usuario)

) ENGINE=InnoDB;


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

    CONSTRAINT uq_matricula_ativa
        UNIQUE (id_aluno_ativo),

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