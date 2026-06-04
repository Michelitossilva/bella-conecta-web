-- ============================================================
-- BELLA CONECTA
-- Script inicial do banco de dados PostgreSQL
-- Curso: Análise e Desenvolvimento de Sistemas
-- ============================================================

-- Remove as tabelas caso já existam.
-- Útil durante o desenvolvimento para recriar o banco do zero.
DROP TABLE IF EXISTS agendamentos CASCADE;
DROP TABLE IF EXISTS servicos CASCADE;
DROP TABLE IF EXISTS profissionais CASCADE;
DROP TABLE IF EXISTS clientes CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;

-- ============================================================
-- Tabela de usuários
-- Responsável pelo login no sistema
-- ============================================================
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL,
    perfil VARCHAR(30) DEFAULT 'recepcionista',

    CONSTRAINT perfil_usuario_valido
        CHECK (perfil IN ('master', 'recepcionista'))
);

-- ============================================================
-- Tabela de clientes
-- Armazena as clientes atendidas pelo instituto
-- ============================================================
CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    observacoes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Tabela de profissionais
-- Armazena os profissionais disponíveis para atendimento
-- ============================================================
CREATE TABLE profissionais (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especialidade VARCHAR(100) NOT NULL,
    telefone VARCHAR(20),
    status BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Tabela de serviços
-- Armazena os serviços oferecidos pelo instituto
-- ============================================================
CREATE TABLE servicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    valor NUMERIC(10,2) NOT NULL,
    duracao INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT valor_servico_valido CHECK (valor >= 0),
    CONSTRAINT duracao_servico_valida CHECK (duracao > 0)
);

-- ============================================================
-- Tabela de agendamentos
-- Relaciona cliente, profissional e serviço
-- ============================================================
CREATE TABLE agendamentos (
    id SERIAL PRIMARY KEY,

    cliente_id INTEGER NOT NULL,
    profissional_id INTEGER NOT NULL,
    servico_id INTEGER NOT NULL,

    data DATE NOT NULL,
    horario TIME NOT NULL,

    status VARCHAR(30) DEFAULT 'agendado',
    valor NUMERIC(10,2),

    forma_pagamento VARCHAR(50),
    status_pagamento VARCHAR(30) DEFAULT 'pendente',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_agendamento_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES clientes(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_agendamento_profissional
        FOREIGN KEY (profissional_id)
        REFERENCES profissionais(id)
        ON DELETE RESTRICT,

    CONSTRAINT fk_agendamento_servico
        FOREIGN KEY (servico_id)
        REFERENCES servicos(id)
        ON DELETE RESTRICT,

    -- Evita dois atendimentos no mesmo horário para o mesmo profissional
    CONSTRAINT horario_unico_profissional
        UNIQUE (profissional_id, data, horario),

    -- Status padronizados do atendimento
    CONSTRAINT status_agendamento_valido
        CHECK (status IN ('agendado', 'concluido', 'cancelado')),

    -- Status padronizados do pagamento
    CONSTRAINT status_pagamento_valido
        CHECK (status_pagamento IN ('pendente', 'pago')),

    -- Formas de pagamento aceitas
    CONSTRAINT forma_pagamento_valida
        CHECK (
            forma_pagamento IS NULL OR
            forma_pagamento IN ('pix', 'dinheiro', 'cartao_credito', 'cartao_debito')
        ),

    -- Regra: somente atendimento concluído pode estar pago
    CONSTRAINT pagamento_apenas_atendimento_concluido
        CHECK (
            status_pagamento = 'pendente'
            OR
            (
                status_pagamento = 'pago'
                AND status = 'concluido'
                AND forma_pagamento IS NOT NULL
            )
        )
);
