# Calculadora para autônomo

Calcula honorários de consultor individual contratado como pessoa física. Parte do líquido combinado e chega ao valor bruto do contrato, ou faz o caminho inverso. O honorário pode ser informado por mês ou por hora. Considera a contribuição ao Instituto Nacional do Seguro Social (INSS) retida e patronal, o Imposto de Renda Retido na Fonte (IRRF), o Imposto sobre Serviços (ISS), a Contribuição sobre Bens e Serviços (CBS) e o Imposto sobre Bens e Serviços (IBS).

É uma página estática: não tem servidor, banco de dados nem coleta de dados.

## Publicar no GitHub Pages

No plano gratuito, o GitHub Pages só funciona com repositório público.

1. Em Settings > General > Danger Zone, mude a visibilidade para pública.
2. Em Settings > Pages, escolha "Deploy from a branch", branch `main`, pasta `/ (root)`.
3. Em alguns minutos a página estará em `https://luciano-victor.github.io/calculadora-autonomo/`.

## Colocar no Google Sites

1. No editor do site, abra Inserir > Incorporar > Por URL.
2. Cole o endereço do GitHub Pages e escolha a exibição da página inteira.
3. Aumente a altura do bloco até a barra de rolagem interna deixar de incomodar.

Sem GitHub Pages, use Inserir > Incorporar > Incorporar código e cole o conteúdo de `calculadora-arquivo-unico.html`. Nesse caso, toda atualização exige colar de novo.

## Atualizar os parâmetros

Tudo o que muda por lei está em `js/parametros.js`, separado por vigência. Em janeiro de 2027, quando saírem o novo teto do INSS e o salário mínimo:

1. Copie `INSS_2026` como `INSS_2027`, com os novos valores, e use-o na vigência de 2027.
2. Esvazie a lista `provisorios` dessa vigência e atualize `atualizadoEm`.
3. Rode os testes e gere de novo o arquivo único.

## Testar

Requer Node.js 22, sem instalar pacotes.

```bash
node --test 'testes/*.test.js'
```

```bash
node ferramentas/gerar-arquivo-unico.js
```

## Arquivos

| Caminho | Conteúdo |
|---|---|
| `index.html`, `css/`, `js/app.js` | Interface |
| `js/motor.js` | Regras de cálculo |
| `js/parametros.js` | Tabelas e alíquotas por vigência |
| `testes/` | Testes do motor |
| `docs/legislacao.md` | Legislação aplicada e pontos controversos |
| `docs/validacao.md` | O que foi conferido e o que não foi |
| `ferramentas/` | Arquivo único e comparação com a calculadora da Receita Federal |
