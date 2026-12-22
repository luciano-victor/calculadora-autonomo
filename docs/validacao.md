# Validação

Conferência realizada em vinte e dois de dezembro de 2026.

## O que foi conferido

- Imposto de renda: os cinco exemplos numéricos publicados pela Receita Federal para a Lei nº 15.270/2025 produzem o mesmo imposto.
- CBS e IBS: 800 operações sorteadas, entre R$ 1.000,00 e R$ 41.000,00, comparadas com a calculadora oficial da Receita Federal (versão 1.7.3) em execução local, sem diferença. Foram cobertos União, Estado, município e empresa, com e sem a redução de 30%.
- Do líquido ao bruto: 900 valores sorteados em seis cenários retornam exatamente o líquido pedido. Nas faixas críticas, o resultado foi comparado com a varredura de todos os brutos possíveis, centavo a centavo.

## Condições da comparação com a Receita

O programa oficial traz um redutor de compra pública de 2027 diferente do fixado pelo Senado. Para comparar, dois ajustes foram feitos só no ambiente de teste:

1. O redutor de 2027 no banco local do programa oficial passou a 39,7.
2. O motor aplicou o redutor também ao IBS, como faz o programa oficial.

A comparação valida a mecânica e o arredondamento. Não valida o valor do redutor nem a decisão de limitá-lo à CBS.

## O que não foi conferido

- O texto oficial do Decreto-Lei nº 406/1968 e da Instrução Normativa RFB nº 2.110/2022, indisponíveis nas fontes consultadas.
- O texto da Lei Complementar nº 242/2026. Segundo notícias, ela não trata de serviços de consultoria.
- A legislação de ISS de qualquer município.
- O cálculo de INSS, cuja conferência se limitou a exemplos feitos à mão sobre o texto da lei.
