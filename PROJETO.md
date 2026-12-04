# Clara · finanças sem complicação

Aplicativo de organização de finanças pessoais por conversa, construído a partir do PRD do MVP. A pessoa registra gastos e receitas falando naturalmente, a Clara interpreta a mensagem, sugere uma categoria e só salva depois da confirmação.

## Como rodar

```bash
npm install
npm run dev
```

Abra o endereço exibido pelo Vite (por padrão, `http://localhost:5173`).

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## O que está implementado

- **Onboarding** com nome e opção de explorar dados de exemplo ou começar do zero.
- **Chat em linguagem natural** (português): identifica valor, data, descrição e tipo da transação.
- **Classificação automática** em categorias de receita e despesa, com correção fácil.
- **Confirmação antes de salvar**, com resumo compacto e opção de ajustar detalhes.
- **Perguntas no chat**: resumo do mês, total gasto, metas e dicas.
- **Painel** com saldo, receitas, despesas, taxa de poupança, gráfico de 6 meses e últimos registros.
- **Transações** com busca, filtros por mês, tipo e categoria, edição e exclusão.
- **Metas financeiras** com progresso, prazo opcional, aportes e conclusão.
- **Relatórios** com comparativo mensal, despesas por categoria e leitura do agente financeiro.
- **Configurações** com perfil, preferências (incluindo ocultar valores), exportação em JSON e exclusão de dados.
- **Dicas educativas** geradas a partir dos registros, com tom acolhedor e sem recomendação de investimento.

## Estrutura

```
src/
  components/   UI, gráficos, layout, formulários e linhas de transação
  lib/          parser de linguagem natural, categorias, insights, store e formatação
  pages/        onboarding, painel, chat, transações, metas, relatórios e configurações
  types.ts      modelos de dados
```

## Decisões de produto

- **Confirmação humana:** nenhuma transação é salva sem revisão, reduzindo erros de interpretação.
- **Categorias simples:** poucas categorias, com “Outros” quando há incerteza.
- **Dicas explicáveis:** cada sugestão informa o dado que a motivou e é sempre opcional.
- **Sem acesso bancário:** o MVP não conecta contas, não movimenta dinheiro e deixa isso claro.
- **Privacidade:** os dados ficam no `localStorage` do navegador neste protótipo; a versão de produção deve usar autenticação e armazenamento seguro no servidor.

## Limitações do protótipo

- A interpretação de linguagem é baseada em regras locais (sem LLM), suficiente para o fluxo do MVP, mas limitada a construções comuns.
- Não há backend, autenticação real, sincronização entre dispositivos ou notificações push.
- Os dados de exemplo incluem o mês corrente completo para demonstrar gráficos e recomendações; use “Começar do zero” no painel para limpar.
- As dicas são educativas e não substituem orientação financeira profissional.

## Próximos passos sugeridos

1. Testar o protótipo com pessoas iniciantes e observar onde o chat gera dúvida.
2. Medir aceitação das categorias sugeridas e ajustar as palavras-chave.
3. Evoluir o parser para um serviço de linguagem natural com confirmação e fallback.
4. Adicionar autenticação, armazenamento seguro e exportação/portabilidade de dados.
5. Validar a utilidade percebida das dicas antes de ampliar o escopo.
