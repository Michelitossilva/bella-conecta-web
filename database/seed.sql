-- ============================================================
-- BELLA CONECTA
-- Dados iniciais para testes
-- ============================================================

TRUNCATE TABLE agendamentos, servicos, profissionais, clientes, usuarios
RESTART IDENTITY CASCADE;

-- Usuários iniciais do sistema
-- E-mail: admin@bellaconecta.com
-- Senha: 123456
-- E-mail: recepcao@bellaconecta.com
-- Senha: 123456
-- A senha é gerada com criptografia usando pgcrypto.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

INSERT INTO usuarios (nome, email, senha, perfil)
VALUES
('Administrador', 'admin@bellaconecta.com', crypt('123456', gen_salt('bf')), 'master'),
('Recepção', 'recepcao@bellaconecta.com', crypt('123456', gen_salt('bf')), 'recepcionista');

-- Clientes
INSERT INTO clientes (nome, telefone, email, observacoes)
VALUES
('Maria Oliveira', '5551999999999', 'maria@email.com', 'Cliente prefere atendimento pela tarde.'),
('Ana Souza', '5551988888888', 'ana@email.com', 'Cliente frequente de manicure.'),
('Juliana Santos', '5551977777777', 'juliana@email.com', 'Cliente interessada em escova e hidratação.');

-- Profissionais
INSERT INTO profissionais (nome, especialidade, telefone, status)
VALUES
('Camila Rocha', 'Cabelo', '5551966666666', true),
('Fernanda Lima', 'Cabelo', '5551955555555', true),
('Patricia Alves', 'Unhas', '5551944444444', true),
('Renata Costa', 'Unhas', '5551933333333', true),
('Beatriz Martins', 'Sobrancelhas', '5551922222222', true),
('Larissa Gomes', 'Sobrancelhas', '5551911111111', true);

-- Serviços
INSERT INTO servicos (nome, valor, duracao)
VALUES
('Escova', 90.00, 60),
('Hidratação', 120.00, 90),
('Manicure', 45.00, 45),
('Pedicure', 50.00, 45),
('Design de Sobrancelhas', 60.00, 40);

-- Agendamentos iniciais
INSERT INTO agendamentos (
    cliente_id,
    profissional_id,
    servico_id,
    data,
    horario,
    status,
    valor,
    status_pagamento
)
VALUES
(1, 1, 1, CURRENT_DATE, '14:00', 'agendado', 90.00, 'pendente'),
(2, 3, 3, CURRENT_DATE, '15:00', 'agendado', 45.00, 'pendente'),
(3, 2, 2, CURRENT_DATE + INTERVAL '1 day', '10:00', 'agendado', 120.00, 'pendente');
