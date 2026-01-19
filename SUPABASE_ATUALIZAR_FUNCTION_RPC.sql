-- Atualizar a função RPC para filtrar apenas vacinações não contatadas
-- Execute este SQL no Supabase SQL Editor

-- Primeiro, remover a função existente
DROP FUNCTION IF EXISTS listar_vacinacoes_urgentes(uuid);

-- Agora criar a função atualizada (usando SQL simples em vez de plpgsql)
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
  vendedor_nome TEXT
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
    u.nome::TEXT AS vendedor_nome
  FROM vacinacoes v
  INNER JOIN clientes c ON v.cliente_id = c.id
  INNER JOIN caes ca ON v.cao_id = ca.id
  INNER JOIN tipos_vacina tv ON v.tipo_vacina_id = tv.id
  INNER JOIN usuarios u ON v.vendedor_id = u.id
  WHERE
    v.empresa_id = p_empresa_id
    AND v.data_proxima_dose IS NOT NULL
    AND v.data_proxima_dose <= CURRENT_DATE + INTERVAL '7 days'
    AND (v.contatado IS NULL OR v.contatado = FALSE)
  ORDER BY
    (CASE
      WHEN (v.data_proxima_dose - CURRENT_DATE) < 0 THEN 1
      WHEN (v.data_proxima_dose - CURRENT_DATE) = 0 THEN 2
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 3 THEN 3
      WHEN (v.data_proxima_dose - CURRENT_DATE) <= 7 THEN 4
      ELSE 5
    END),
    v.data_proxima_dose ASC;
$$;

-- Adicionar comentário na função
COMMENT ON FUNCTION listar_vacinacoes_urgentes(UUID) IS
'Lista vacinações urgentes (vencidas ou que vencem em até 7 dias) que ainda não foram contatadas';
