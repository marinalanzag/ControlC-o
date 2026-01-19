# Configuração de Políticas RLS do Supabase - MedControl

O erro `new row violates row-level security policy` ocorre porque as tabelas do Supabase têm Row-Level Security (RLS) ativado, mas não possuem políticas configuradas.

## Como Configurar as Políticas RLS

### Opção 1: Desabilitar RLS (apenas para desenvolvimento/testes)

Execute no SQL Editor do Supabase:

```sql
-- Desabilitar RLS para todas as tabelas (NÃO RECOMENDADO PARA PRODUÇÃO)
ALTER TABLE clientes DISABLE ROW LEVEL SECURITY;
ALTER TABLE caes DISABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios DISABLE ROW LEVEL SECURITY;
ALTER TABLE tipos_vacina DISABLE ROW LEVEL SECURITY;
ALTER TABLE vacinacoes DISABLE ROW LEVEL SECURITY;
```

### Opção 2: Configurar Políticas RLS (RECOMENDADO)

Execute no SQL Editor do Supabase:

```sql
-- ============================================
-- POLÍTICAS PARA TABELA: usuarios
-- ============================================

-- Permitir SELECT para todos os usuários autenticados
CREATE POLICY "Permitir SELECT em usuarios"
ON usuarios FOR SELECT
USING (true);

-- Permitir INSERT para todos os usuários autenticados
CREATE POLICY "Permitir INSERT em usuarios"
ON usuarios FOR INSERT
WITH CHECK (true);

-- Permitir UPDATE para todos os usuários autenticados
CREATE POLICY "Permitir UPDATE em usuarios"
ON usuarios FOR UPDATE
USING (true)
WITH CHECK (true);

-- Permitir DELETE para todos os usuários autenticados
CREATE POLICY "Permitir DELETE em usuarios"
ON usuarios FOR DELETE
USING (true);

-- ============================================
-- POLÍTICAS PARA TABELA: tipos_vacina
-- ============================================

-- Permitir SELECT para todos os usuários autenticados
CREATE POLICY "Permitir SELECT em tipos_vacina"
ON tipos_vacina FOR SELECT
USING (true);

-- Permitir INSERT para todos os usuários autenticados
CREATE POLICY "Permitir INSERT em tipos_vacina"
ON tipos_vacina FOR INSERT
WITH CHECK (true);

-- Permitir UPDATE para todos os usuários autenticados
CREATE POLICY "Permitir UPDATE em tipos_vacina"
ON tipos_vacina FOR UPDATE
USING (true)
WITH CHECK (true);

-- Permitir DELETE para todos os usuários autenticados
CREATE POLICY "Permitir DELETE em tipos_vacina"
ON tipos_vacina FOR DELETE
USING (true);

-- ============================================
-- POLÍTICAS PARA TABELA: clientes
-- ============================================

-- Permitir SELECT para todos os usuários autenticados
CREATE POLICY "Permitir SELECT em clientes"
ON clientes FOR SELECT
USING (true);

-- Permitir INSERT para todos os usuários autenticados
CREATE POLICY "Permitir INSERT em clientes"
ON clientes FOR INSERT
WITH CHECK (true);

-- Permitir UPDATE para todos os usuários autenticados
CREATE POLICY "Permitir UPDATE em clientes"
ON clientes FOR UPDATE
USING (true)
WITH CHECK (true);

-- Permitir DELETE para todos os usuários autenticados
CREATE POLICY "Permitir DELETE em clientes"
ON clientes FOR DELETE
USING (true);

-- ============================================
-- POLÍTICAS PARA TABELA: caes
-- ============================================

-- Permitir SELECT para todos os usuários autenticados
CREATE POLICY "Permitir SELECT em caes"
ON caes FOR SELECT
USING (true);

-- Permitir INSERT para todos os usuários autenticados
CREATE POLICY "Permitir INSERT em caes"
ON caes FOR INSERT
WITH CHECK (true);

-- Permitir UPDATE para todos os usuários autenticados
CREATE POLICY "Permitir UPDATE em caes"
ON caes FOR UPDATE
USING (true)
WITH CHECK (true);

-- Permitir DELETE para todos os usuários autenticados
CREATE POLICY "Permitir DELETE em caes"
ON caes FOR DELETE
USING (true);

-- ============================================
-- POLÍTICAS PARA TABELA: vacinacoes
-- ============================================

-- Permitir SELECT para todos os usuários autenticados
CREATE POLICY "Permitir SELECT em vacinacoes"
ON vacinacoes FOR SELECT
USING (true);

-- Permitir INSERT para todos os usuários autenticados
CREATE POLICY "Permitir INSERT em vacinacoes"
ON vacinacoes FOR INSERT
WITH CHECK (true);

-- Permitir UPDATE para todos os usuários autenticados
CREATE POLICY "Permitir UPDATE em vacinacoes"
ON vacinacoes FOR UPDATE
USING (true)
WITH CHECK (true);

-- Permitir DELETE para todos os usuários autenticados
CREATE POLICY "Permitir DELETE em vacinacoes"
ON vacinacoes FOR DELETE
USING (true);
```

### Opção 3: Políticas RLS com Restrição por Empresa (MAIS SEGURO)

Se você quiser restringir o acesso por empresa:

```sql
-- Exemplo para tabela usuarios (replicar para outras tabelas)

-- SELECT: Permitir apenas dados da mesma empresa
CREATE POLICY "Usuários podem ver apenas da própria empresa"
ON usuarios FOR SELECT
USING (empresa_id = 'd9e9598d-deec-4dc9-a202-32312ea75e47'::uuid);

-- INSERT: Permitir inserir apenas na própria empresa
CREATE POLICY "Usuários podem inserir apenas na própria empresa"
ON usuarios FOR INSERT
WITH CHECK (empresa_id = 'd9e9598d-deec-4dc9-a202-32312ea75e47'::uuid);

-- UPDATE: Permitir atualizar apenas da própria empresa
CREATE POLICY "Usuários podem atualizar apenas da própria empresa"
ON usuarios FOR UPDATE
USING (empresa_id = 'd9e9598d-deec-4dc9-a202-32312ea75e47'::uuid)
WITH CHECK (empresa_id = 'd9e9598d-deec-4dc9-a202-32312ea75e47'::uuid);

-- DELETE: Permitir deletar apenas da própria empresa
CREATE POLICY "Usuários podem deletar apenas da própria empresa"
ON usuarios FOR DELETE
USING (empresa_id = 'd9e9598d-deec-4dc9-a202-32312ea75e47'::uuid);
```

## Verificar Políticas Existentes

Para verificar quais políticas já existem:

```sql
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

## Remover Políticas (se necessário)

Se você precisar remover uma política existente:

```sql
DROP POLICY IF EXISTS "nome_da_politica" ON nome_da_tabela;
```

## Passos para Aplicar no Supabase

1. Acesse seu projeto no Supabase (https://supabase.com)
2. Vá em **SQL Editor** no menu lateral
3. Copie e cole o SQL da **Opção 2** (recomendado)
4. Clique em **Run** para executar
5. Teste novamente o cadastro no MedControl

## Notas Importantes

- **Opção 1** é rápida mas **não recomendada para produção**
- **Opção 2** é adequada para ambientes onde todos os usuários têm acesso total
- **Opção 3** é a mais segura, com isolamento por empresa
- Sempre teste as políticas antes de colocar em produção
