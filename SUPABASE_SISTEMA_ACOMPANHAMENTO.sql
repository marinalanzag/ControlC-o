-- Sistema de Acompanhamento Completo: Contatado vs Retornou
-- Execute este SQL no Supabase SQL Editor

-- 1. Adicionar novos campos na tabela vacinacoes
DO $$
BEGIN
    -- Campo para marcar se foi contatado
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'contatado'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN contatado BOOLEAN DEFAULT FALSE;
    END IF;

    -- Campo para data do contato
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'data_contato'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN data_contato TIMESTAMPTZ;
    END IF;

    -- Campo para marcar se o cliente retornou
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'cliente_retornou'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN cliente_retornou BOOLEAN DEFAULT FALSE;
    END IF;

    -- Campo para data do retorno
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'data_retorno'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN data_retorno TIMESTAMPTZ;
    END IF;

    -- Campo para observações do contato
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'vacinacoes'
        AND column_name = 'observacoes_contato'
    ) THEN
        ALTER TABLE vacinacoes
        ADD COLUMN observacoes_contato TEXT;
    END IF;
END $$;

-- 2. Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_vacinacoes_contatado
ON vacinacoes(contatado)
WHERE contatado = FALSE;

CREATE INDEX IF NOT EXISTS idx_vacinacoes_cliente_retornou
ON vacinacoes(cliente_retornou)
WHERE cliente_retornou = FALSE;

CREATE INDEX IF NOT EXISTS idx_vacinacoes_status_completo
ON vacinacoes(contatado, cliente_retornou)
WHERE contatado = TRUE AND cliente_retornou = FALSE;

-- 3. Comentários nas colunas
COMMENT ON COLUMN vacinacoes.contatado IS 'Indica se o cliente foi contatado sobre esta vacinação';
COMMENT ON COLUMN vacinacoes.data_contato IS 'Data e hora em que o cliente foi contatado';
COMMENT ON COLUMN vacinacoes.cliente_retornou IS 'Indica se o cliente retornou para aplicar a vacina';
COMMENT ON COLUMN vacinacoes.data_retorno IS 'Data e hora em que o cliente retornou';
COMMENT ON COLUMN vacinacoes.observacoes_contato IS 'Observações sobre o contato (ex: cliente disse que virá amanhã)';

-- 4. Atualizar a função RPC para listar apenas não contatados
DROP FUNCTION IF EXISTS listar_vacinacoes_urgentes(uuid);

CREATE OR REPLACE FUNCTION listar_vacinacoes_urgentes(p_empresa_id UUID)
RETURNS TABLE (
  vacinacao_id UUID,
  cliente_nome TEXT,
  cliente_telefone TEXT,
  cao_nome TEXT,
  vacina_nome TEXT,
  dias_para_vencer INTEGER,
  data_proxima_dose DATE,
  status TEXT,
  prioridade INTEGER,
  vendedor_nome TEXT,
  contatado BOOLEAN,
  data_contato TIMESTAMPTZ,
  observacoes_contato TEXT
)
LANGUAGE SQL
AS $$
  SELECT
    v.id::UUID AS vacinacao_id,
    c.nome::TEXT AS cliente_nome,
    c.telefone::TEXT AS cliente_telefone,
    ca.nome::TEXT AS cao_nome,
    tv.nome::TEXT AS vacina_nome,
    (v.data_proxima_dose - CURRENT_DATE)::INTEGER AS dias_para_vencer,
    v.data_proxima_dose::DATE AS data_proxima_dose,
    CASE
      WHEN (v.data_proxima_dose - CURRENT_DATE) < 0 THEN 'VENCIDA'::TEXT
      WHEN (v.data_proxima_dose - CURRENT_DATE) = 0 THEN 'VENCE_HOJE'::TEXT
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 3 THEN 'VENCE_3_DIAS'::TEXT
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 7 THEN 'VENCE_7_DIAS'::TEXT
      ELSE 'OK'::TEXT
    END AS status,
    CASE
      WHEN (v.data_proxima_dose - CURRENT_DATE) < 0 THEN 1
      WHEN (v.data_proxima_dose - CURRENT_DATE) = 0 THEN 2
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 3 THEN 3
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 7 THEN 4
      ELSE 5
    END::INTEGER AS prioridade,
    u.nome::TEXT AS vendedor_nome,
    COALESCE(v.contatado, FALSE)::BOOLEAN AS contatado,
    v.data_contato::TIMESTAMPTZ AS data_contato,
    v.observacoes_contato::TEXT AS observacoes_contato
  FROM vacinacoes v
  INNER JOIN clientes c ON v.cliente_id = c.id
  INNER JOIN caes ca ON v.cao_id = ca.id
  INNER JOIN tipos_vacina tv ON v.tipo_vacina_id = tv.id
  INNER JOIN usuarios u ON v.vendedor_id = u.id
  WHERE
    v.empresa_id = p_empresa_id
    AND v.data_proxima_dose IS NOT NULL
    AND v.data_proxima_dose <= CURRENT_DATE + INTERVAL '7 days'
    AND (v.cliente_retornou IS NULL OR v.cliente_retornou = FALSE)
  ORDER BY
    (CASE
      WHEN (v.data_proxima_dose - CURRENT_DATE) < 0 THEN 1
      WHEN (v.data_proxima_dose - CURRENT_DATE) = 0 THEN 2
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 3 THEN 3
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 7 THEN 4
      ELSE 5
    END),
    COALESCE(v.contatado, FALSE) ASC,
    v.data_proxima_dose ASC;
$$;

COMMENT ON FUNCTION listar_vacinacoes_urgentes(UUID) IS
'Lista vacinações urgentes que ainda não tiveram retorno do cliente. Prioriza não contatados.';
