# 💸 App de Organização de Finanças Pessoais com Vibe Coding

Aprenda a **criar soluções com IA** de forma criativa, guiando ferramentas como o **Copilot** e o **Lovable** com uma comunicação simples e natural. O foco é desenvolver o conceito de um **App de Organização de Finanças Pessoais**, mas, acima de tudo, aprender o **jeito Vibe de programar com IA**.

## ✨ O que é Vibe Coding

**Vibe Coding** é uma forma leve e criativa de desenvolver com IA, baseada em **conversas naturais e bem estruturadas**. Você não precisa escrever código linha por linha. Em vez disso, aprende a **guiar a IA** descrevendo suas ideias de forma clara, com **intenção e contexto**. Em outras palavras:

> Você mostra a vibe da sua ideia e a IA transforma em solução (ou em um caminho para ela).

## 🎯 Desafio

Problema: Muitas pessoas não conseguem manter um controle financeiro porque os aplicativos exigem muita entrada de dados manual, e a criação de orçamentos é vista como algo tedioso. 

Precisamos de uma solução que permita **controlar as finanças por meio de uma conversa simples**, com **agentes de IA** capazes de criar **planos de economia personalizados e automatizados**. Você deve utilizar as ideias de **Vibe Coding** e **MVP (Produto Mínimo Viável)** para desenvolver o **conceito de um aplicativo** que resolva o problema citado.

> [!IMPORTANT]
> Você **não precisa construir o código**! O foco está em **usar a IA como sua parceira criativa**, transformando boas ideias e prompts em conceitos funcionais que simulam um produto real.

## 🪄 Etapas do Desafio

### 1. Saber o que Pedir é a Chave! Otimize seus Prompts!

Antes de pedir para a IA "criar um app", é importante definir com clareza o que você quer construir e por quê. Para isso, você vai criar um **PRD (Product Requirements Document)** simplificado, uma especificação que serve como _briefing_ para a IA entender sua ideia.

Um bom PRD deve descrever o problema, quem será beneficiado, as principais funcionalidades e o que você espera que a IA entregue. Use o modelo abaixo como ponto de partida e adapte conforme o seu estilo:

- **prompt final** (PRD);  

```txt
# PRD — Organizador de Finanças Pessoais por Conversa

## Visão do produto
Crie um aplicativo de finanças pessoais para iniciantes, com uma experiência simples e acolhedora. A pessoa deve conseguir registrar receitas e despesas conversando em linguagem natural, acompanhar seus gastos e metas em telas claras e receber dicas educativas de um “Agente Financeiro”.

O objetivo é facilitar o controle financeiro sem formulários longos, planilhas ou linguagem técnica. O app não deve movimentar dinheiro nem oferecer recomendações de investimento.

## Público-alvo
Pessoas que querem começar a organizar as próprias finanças, mas consideram planilhas e aplicativos financeiros tradicionais complicados ou trabalhosos.

## Experiência principal
1. A pessoa informa uma receita ou despesa pelo chat.
2. O app identifica valor, descrição, data e tipo da transação.
3. O app sugere uma categoria e mostra os dados para confirmação.
4. A pessoa confirma, corrige ou cancela o registro.
5. O app atualiza o resumo, os gráficos e o progresso das metas.
6. O Agente Financeiro apresenta dicas contextualizadas e opcionais.

Exemplos de mensagens:
- “Gastei R$ 42 no almoço hoje.”
- “Recebi R$ 3.500 de salário.”
- “Paguei R$ 28 de transporte ontem.”

## Telas principais

### 1. Boas-vindas e cadastro
- Apresentar brevemente o propósito do app.
- Permitir criar conta e entrar.
- Explicar como os dados financeiros serão usados.

### 2. Visão geral
- Mostrar saldo do período selecionado.
- Mostrar total de receitas e despesas.
- Exibir gráfico comparando receitas e despesas.
- Exibir gastos por categoria.
- Mostrar acesso rápido ao chat e às metas.
- Oferecer uma dica do Agente Financeiro quando houver dados suficientes.

### 3. Chat
- Interface de conversa simples, semelhante a um mensageiro.
- Campo para escrever uma receita ou despesa.
- Mostrar uma confirmação com valor, descrição, data e categoria sugerida.
- Oferecer ações para confirmar, editar ou cancelar.
- Permitir que o app faça uma pergunta quando faltar informação.

### 4. Transações
- Listar receitas e despesas registradas.
- Permitir filtrar por período, tipo e categoria.
- Permitir editar ou excluir uma transação.
- Mostrar valor, descrição, data e categoria.

### 5. Metas financeiras
- Permitir criar uma meta com nome, valor desejado e prazo opcional.
- Mostrar valor reservado, valor que falta e progresso visual.
- Permitir atualizar o progresso manualmente.
- Não presumir que o app movimenta ou reserva dinheiro.

### 6. Relatórios
- Mostrar comparação de receitas e despesas por período.
- Mostrar distribuição das despesas por categoria.
- Permitir comparar o período atual com o anterior quando houver dados suficientes.
- Incluir explicações e recomendações simples, sem julgamentos.

### 7. Configurações
- Permitir gerenciar preferências e notificações.
- Incluir opções para exportar ou solicitar a exclusão dos dados.
- Disponibilizar informações de privacidade.

## Funcionalidades do MVP

### Registro por conversa
- Entender mensagens em português natural.
- Identificar valor, data, descrição e se é receita ou despesa.
- Pedir esclarecimentos quando as informações forem ambíguas.
- Sempre solicitar confirmação antes de salvar.
- Permitir corrigir ou cancelar registros.

### Categorias automáticas
Usar categorias iniciais simples:
- Moradia
- Alimentação
- Transporte
- Saúde
- Lazer
- Contas
- Salário
- Outras receitas
- Outros

Mostrar a categoria sugerida e permitir que a pessoa a altere. Se houver incerteza, usar “Outros” em vez de apresentar um palpite como certeza.

### Agente Financeiro
- Oferecer dicas curtas, educativas e opcionais.
- Relacionar cada dica aos dados registrados.
- Explicar o motivo da sugestão.
- Informar quando não houver dados suficientes.
- Usar linguagem acolhedora e sem tom de cobrança.
- Não prometer resultados nem recomendar investimentos.

Exemplo de dica:
“Seus gastos com delivery foram maiores este mês do que no anterior. Se fizer sentido para você, pode definir um limite mensal para essa categoria.”

### Gráficos e relatórios
- Comparar receitas e despesas.
- Exibir despesas por categoria.
- Permitir selecionar períodos.
- Mostrar recomendações somente quando houver um padrão compreensível.
- Informar que os resultados dependem das transações registradas.

## Diretrizes de interface e conteúdo
- Usar português claro, acessível e educativo.
- Criar uma interface visual simples, amigável e responsiva.
- Evitar excesso de informações na mesma tela.
- Usar gráficos fáceis de compreender, com legendas e valores visíveis.
- Destacar ações principais, como “Registrar transação” e “Criar meta”.
- Apresentar mensagens de erro úteis e explicar como resolvê-las.
- Não usar linguagem que culpabilize a pessoa por seus gastos.

## Dados e estados de exemplo
Criar dados demonstrativos para que o protótipo mostre como o produto funciona:
- Receitas e despesas de diferentes categorias.
- Transações recentes.
- Uma meta financeira em andamento.
- Pelo menos um gráfico comparativo mensal.
- Uma dica contextual do Agente Financeiro.

Indicar claramente que os dados demonstrativos são fictícios. A estrutura deve permitir substituir os exemplos por dados reais posteriormente.

## Fora do escopo do MVP
- Conexão com bancos ou cartões.
- Pagamentos e transferências.
- Consultoria financeira ou recomendações de investimento.
- Previsões financeiras avançadas.
- Funcionalidades sociais.

## Privacidade e segurança
- Solicitar somente os dados necessários.
- Proteger informações pessoais e financeiras.
- Explicar como os dados são usados.
- Permitir solicitar a exclusão dos dados.
- Evitar exibir valores financeiros sensíveis em notificações na tela bloqueada.

## Objetivo de validação
O MVP deve ajudar a verificar se pessoas iniciantes conseguem:
- Registrar uma transação pelo chat sem dificuldade.
- Entender e corrigir a categoria sugerida.
- Compreender o resumo e os gráficos.
- Criar uma meta financeira.
- Considerar as dicas úteis, claras e respeitosas.

## Observação para implementação
Priorize primeiro uma experiência funcional de ponta a ponta: chat com confirmação, lista de transações, resumo visual e criação de metas. Mantenha o produto preparado para conectar posteriormente um backend e serviços de interpretação de linguagem natural, sem afirmar que integrações financeiras já existem.
```

- Um resumo do que o seu **App de Finanças Pessoais** faz;
  Aplicativo de finanças pessoais para iniciantes, com uma experiência simples e acolhedora. A pessoa deve conseguir registrar receitas e despesas conversando em linguagem natural, acompanhar seus gastos e metas     em telas claras e receber dicas educativas de um “Agente Financeiro”.

- Prints ou pequenos vídeos das interações com a IA:
  No Lovable, v.
<img width="1853" height="816" alt="image" src="https://github.com/user-attachments/assets/901e291d-dc08-4dd7-9a84-9f9fca3a9a88" />
  No OpenCode, utilizando o DeepSeek v4.1
<img width="1327" height="569" alt="image" src="https://github.com/user-attachments/assets/579e0656-a3aa-4669-b0f6-6ffddcbaa8c0" />

- Telas dos Apps gerados:

  No Lovable:
<img width="1685" height="828" alt="image" src="https://github.com/user-attachments/assets/e26794b9-fbbf-416b-bfc1-e9e3589d8a7b" />

  No OpenCode:
<img width="1132" height="793" alt="image" src="https://github.com/user-attachments/assets/59df5469-fa7a-45b0-bcf7-36041b18a41e" />
<img width="1120" height="758" alt="image" src="https://github.com/user-attachments/assets/e3dbfe90-b08e-414d-a216-b15a2a2ec4b1" />
<img width="1127" height="778" alt="image" src="https://github.com/user-attachments/assets/192a684d-799b-411b-be41-5474cff77dd6" />
<img width="1135" height="770" alt="image" src="https://github.com/user-attachments/assets/ea173b5e-5e14-4c54-b710-64ca78762a68" />


## 💬 Conclusão

Vibe Coding é sobre clareza, curiosidade e criatividade, não sobre perfeição técnica. O verdadeiro objetivo aqui é aprender a pensar junto com a IA, transformando ideias em conceitos reais e enxergando a tecnologia como uma extensão do seu raciocínio criativo. Cada interação é um experimento, quanto mais clara for sua intenção, mais surpreendente será o resultado.

---

## 🚀 Implementação do MVP

Além do conceito e do PRD, este repositório contém uma implementação funcional do aplicativo, construída com **React + Vite + Tailwind CSS**.

- **Nome do app:** Clara — finanças sem complicação
- **Demo online:** https://monicakkc.github.io/dio-lab-vibe-coding-app-financas/
- **Código-fonte:** [`src/`](./src)
- **Documentação do projeto** (funcionalidades, como rodar, decisões e limitações): [PROJETO.md](./PROJETO.md)

Para rodar localmente:

```bash
npm install
npm run dev
```

A versão de demonstração salva os dados apenas no navegador e não conecta contas bancárias.
