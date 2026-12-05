# 🎲 ETMOS RPG — Foundry VTT

Leve suas aventuras de **ETMOS RPG** ao Foundry VTT com uma ficha própria, um gerador de personagens, compêndios de partículas mágicas e ferramentas para compor Frases Mágicas.

Esta é uma **implementação independente e não oficial**. ETMOS RPG e sua obra original pertencem a **Rafa Reis e à Editora Balde Galático**. Este repositório não concede direitos de distribuição sobre o livro, suas regras, textos ou outros materiais de terceiros.

## ✨ Por que usar?

Crie personagens com as escolhas iniciais reunidas em uma janela, arraste partículas dos compêndios para o Grimório e formule magias usando apenas as partículas conhecidas. A ficha acompanha atributos, recursos, Habilidades, Conceito e Marcos de Crescimento, enquanto os testes e a conjuração aparecem em cards no chat.

## 🎯 Principais recursos

- 🎨 **Duas fichas de personagem** — Ficha clássica e Ficha Arcana, com símbolos SVG, retrato ampliado, recursos interativos, pesquisa de partículas e anéis de crescimento. Ambas usam os mesmos dados.
- 🧭 **Gerador de personagens** — Distribuição de atributos e escolhas iniciais de partículas, características de Origem e Habilidades.
- 📚 **Compêndios organizados** — Funções, Objetos, Características, Complementos por nível, Origens e Habilidades Práticas e Teóricas. Clique para ler a descrição ou arraste o item para a ficha.
- ✨ **Construtor de Frases Mágicas** — Selecione uma Função, um Objeto e as demais partículas conhecidas; descreva a intenção e envie a frase ao chat. A Complexidade do efeito é definida pela mesa.
- 🎲 **Testes personalizados** — Rolagem de 2d6 com atributo, bônus de habilidade conhecida e modificador circunstancial; habilidades repetíveis somam seus bônus.
- 💬 **Chat personalizado** — Cards para testes, Frases Mágicas, características de Origem e Habilidades.
- 📈 **Marcos de Crescimento** — Cinco caixas interativas por categoria, escolha de bônus de progressão e avanço de nível.
- 📝 **Conceito** — Valores, Comportamentos, Futuro, Pontos de Importância, Aparência e História.

## ⚙️ Compatibilidade

| **Requisito** | **Versão** |
| --- | --- |
| Foundry VTT | V13 ou V14 Stable, com alvo no Build 367 |
| ETMOS para Foundry | 1.1.2 |
| Material de referência | ETMOS RPG, de Rafa Reis e Editora Balde Galático |

O pacote funciona como **sistema de jogo próprio** do Foundry e não exige outro sistema instalado. A estrutura foi validada por testes isolados; o funcionamento completo ainda precisa ser confirmado em uma instalação real das duas versões.

## 📦 Instalação

### Manifesto

`https://github.com/DMArkhron/EtmosRPG-UnofficialDMArkhron/releases/latest/download/system.json`

### Instalação manual

1. Baixe o arquivo `etmos.zip` de uma Release.
2. Feche o Foundry, extraia o ZIP e renomeie a pasta extraída para `etmos`. Coloque-a em `Data/systems/etmos`.
3. Confira que o manifesto está em `Data/systems/etmos/system.json`.
4. Abra o Foundry, crie um mundo e selecione **ETMOS RPG**.

## 🎮 Primeiros passos

- Para experimentar a Ficha Arcana, abra a configuração de ficha de um ator (menu de cabeçalho do Foundry), selecione **Ficha ETMOS · Arcana** e confirme. A ficha clássica permanece disponível.
- No diretório de Atores, mestres e jogadores podem clicar em **Gerar personagem ETMOS** para fazer as escolhas do nível 1. Para criar a ficha, jogadores precisam da permissão Criar Atores do Foundry; cada ficha criada por um jogador pertence a ele.
- Consulte os compêndios de partículas, Origens e Habilidades; clique em um item para ler sua descrição ou arraste-o para uma ficha existente.
- Na ficha, abra **Grimório → Conjurar**, monte a frase com partículas conhecidas e envie sua intenção ao chat.
- Clique em qualquer partícula de uma Frase Mágica no chat para abrir seu compêndio e consultar a descrição original.
- Use os botões **Rolar** junto aos atributos para aplicar Habilidades e modificadores ao teste.
- Marque os **Marcos de Crescimento** e escolha os bônus quando uma categoria estiver completa.

## 🔄 Atualizações

Antes de atualizar o sistema ou migrar um mundo do Foundry V13 para o V14, faça uma cópia de segurança do mundo. Substitua a pasta `etmos`, reinicie o Foundry e consulte as notas da versão para mudanças de dados e compatibilidade.

## 🐛 Problemas e sugestões

Abra uma [**Issue**](https://github.com/DMArkhron/EtmosRPG-UnofficialDMArkhron/issues) com, quando possível:

- Uma captura de tela ou mensagem do console.
- As versões do Foundry e deste sistema.
- Os passos para reproduzir o problema.
- Os módulos ativos no mundo.

## 👤 Créditos e direitos

**Implementação não oficial para Foundry VTT desenvolvida por DM Arkhron.**

**ETMOS RPG é uma obra de Rafa Reis e da Editora Balde Galático.** Todos os direitos sobre a obra original, seus textos, regras, arte e materiais relacionados permanecem com seus titulares. Este projeto não é afiliado, endossado nem publicado oficialmente por Rafa Reis ou pela Editora Balde Galático. Materiais de terceiros conservam seus próprios direitos.

- Rafa Reis

`https://linktr.ee/atavolaproducoes`

- Editora Balde Galáctico

`https://baldegalactico.com.br/jogo/etmos/`


