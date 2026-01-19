-- Adicionar campos de controle de contato na tabela vacinacoes
-- Execute este SQL no Supabase SQL Editor

-- Verificar se as colunas já existem antes de adicionar
DO $$
BEGIN
    -- Adicionar coluna 'contatado' se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'contatado'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN contatado BOOLEAN DEFAULT FALSE;
    END IF;

    -- Adicionar coluna 'data_contato' se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'data_contato'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN data_contato TIMESTAMPTZ;
    END IF;
END $$;

-- Criar índice para melhor performance nas consultas
CREATE INDEX IF NOT EXISTS idx_vacinacoes_contatado
ON vacinacoes(contatado)
WHERE contatado = FALSE;

-- Comentários nas colunas para documentação
COMMENT ON COLUMN vacinacoes.contatado IS 'Indica se o cliente foi contatado sobre esta vacinação';
COMMENT ON COLUMN vacinacoes.data_contato IS 'Data e hora em que o cliente foi contatado';
