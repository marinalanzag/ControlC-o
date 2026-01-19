# 📊 Sistema de Acompanhamento Completo: Contatado vs Retornou

## 🎯 Objetivo

Separar o fluxo de acompanhamento em **duas etapas distintas**:

1. **Contatado** 📞 - Quando você liga/envia mensagem para o cliente
2. **Cliente Retornou** 🎉 - Quando o cliente efetivamente volta e aplica a vacina

## 🔄 Fluxo de Trabalho

```
┌─────────────────┐
│   Dashboard     │
│  (Urgentes)     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌──────────────────┐
│  📞 Contatar    │────▶│ ✅ Contatado     │
│  Cliente        │     │ (com observação) │
└─────────────────┘     └────────┬─────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │ 🎉 Cliente      │
                        │   Retornou      │
                        └────────┬────────┘
                                 │
                                 ▼
                        ┌─────────────────┐
                        │  Removido do    │
                        │    Dashboard    │
                        └─────────────────┘
```

## 🗂️ Campos no Banco de Dados

### Tabela: `vacinacoes`

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `contatado` | BOOLEAN | Se o cliente foi contatado |
| `data_contato` | TIMESTAMPTZ | Data/hora do contato |
| `observacoes_contato` | TEXT | Observações do contato (ex: "disse que vem amanhã") |
| `cliente_retornou` | BOOLEAN | Se o cliente retornou |
| `data_retorno` | TIMESTAMPTZ | Data/hora do retorno |

## 📋 Configuração no Supabase

### Passo 1: Executar SQL

Execute o arquivo: **`SUPABASE_SISTEMA_ACOMPANHAMENTO.sql`**

Este SQL irá:
- ✅ Criar os 5 novos campos
- ✅ Criar índices para performance
- ✅ Atualizar a função RPC para o novo sistema

## 🎨 Interface do Dashboard

### Card de Vacinação - Estados Visuais

#### Estado 1: Não Contatado
```
┌────────────────────────────┐
│ Marina Lanza               │
│ Carlota                    │
│ Vacina: Raiva              │
│ ⚠️ Vence em 2 dias         │
│                            │
│ [💬 WhatsApp] [📞 Contatar]│
│ [🎉 Cliente Retornou]      │
└────────────────────────────┘
```

#### Estado 2: Contatado (aguardando retorno)
```
┌────────────────────────────┐
│ Marina Lanza               │
│ Carlota                    │
│ Vacina: Raiva              │
│ ⚠️ Vence em 2 dias         │
│                            │
│ ✅ Contatado em 19/01 14:30│
│ 💬 Disse que vem amanhã    │
│                            │
│ [💬 WhatsApp] [✓ Contatado]│
│ [🎉 Cliente Retornou]      │
└────────────────────────────┘
```

#### Estado 3: Cliente Retornou
```
(Removido do dashboard)
```

## 🔍 Lógica do Sistema

### Dashboard mostra:
- ✅ Vacinações urgentes (vencidas ou que vencem em 7 dias)
- ✅ **FILTRO**: Apenas vacinações onde `cliente_retornou = FALSE`
- ✅ **PRIORIDADE**: Não contatados aparecem primeiro

### Botões:

#### 1. 📞 Contatar
- Pede observação (opcional)
- Marca `contatado = true`
- Registra `data_contato`
- Salva `observacoes_contato`
- **Mantém no dashboard**
- Botão fica desabilitado após clicar

#### 2. 🎉 Cliente Retornou
- Pede confirmação
- Marca `cliente_retornou = true`
- Registra `data_retorno`
- Marca `contatado = true` (caso não estivesse)
- **Remove do dashboard**

## 📊 Relatórios Possíveis

Com os novos campos, você pode gerar:

### 1. Taxa de Retorno
```sql
SELECT
  COUNT(*) FILTER (WHERE cliente_retornou = TRUE) * 100.0 / COUNT(*) as taxa_retorno
FROM vacinacoes
WHERE contatado = TRUE;
```

### 2. Tempo Médio de Retorno
```sql
SELECT
  AVG(data_retorno - data_contato) as tempo_medio
FROM vacinacoes
WHERE cliente_retornou = TRUE;
```

### 3. Clientes Contatados mas Não Retornaram
```sql
SELECT *
FROM vacinacoes v
JOIN clientes c ON v.cliente_id = c.id
WHERE v.contatado = TRUE
  AND v.cliente_retornou = FALSE
  AND v.data_contato < NOW() - INTERVAL '3 days';
```

## ✅ Como Usar

### Cenário 1: Cliente Atende e Diz que Vem
1. Clique em **"💬 WhatsApp"** para abrir conversa
2. Após falar com cliente, clique em **"📞 Contatar"**
3. Digite a observação: "Confirmou que vem amanhã às 14h"
4. Cliente permanece no dashboard para acompanhamento
5. Quando cliente chegar, clique em **"🎉 Cliente Retornou"**

### Cenário 2: Cliente Não Atende
1. Clique em **"📞 Contatar"**
2. Digite: "Não atendeu - tentar novamente"
3. Cliente fica no dashboard marcado como contatado
4. Você pode tentar contato novamente mais tarde

### Cenário 3: Cliente Vem Diretamente (sem contato prévio)
1. Clique diretamente em **"🎉 Cliente Retornou"**
2. Sistema marca automaticamente como contatado também

## 🎯 Benefícios

✅ **Controle completo** do funil de vendas
✅ **Acompanhamento** de clientes contatados
✅ **Observações** para contexto da conversa
✅ **Métricas** de taxa de retorno
✅ **Priorização** de não contatados
✅ **Histórico** completo de cada vacinação

## 🚀 Próximos Passos

1. Execute o SQL: `SUPABASE_SISTEMA_ACOMPANHAMENTO.sql`
2. Recarregue o dashboard
3. Teste o fluxo completo
4. Acompanhe suas métricas!
