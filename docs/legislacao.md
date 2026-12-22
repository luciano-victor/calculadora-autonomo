# Legislação aplicada

Levantamento concluído em vinte e dois de dezembro de 2026, para consultor individual contratado como pessoa física por órgão público ou empresa.

## INSS

| Regra | Fundamento |
|---|---|
| Retenção de 11% pelo contratante | Lei nº 10.666/2003, art. 4º; Lei nº 8.212/1991, arts. 21 e 30, § 4º |
| Limite pelo teto, somadas todas as fontes do mês | Lei nº 8.212/1991, art. 28, III |
| Teto de R$ 8.475,55 e salário mínimo de R$ 1.621,00 em 2026 | Portaria Interministerial MPS/MF nº 13/2026 |
| Complementação quando a remuneração do mês fica abaixo do salário mínimo | Lei nº 10.666/2003, art. 5º |
| Contribuição patronal de 20%, sem teto | Lei nº 8.212/1991, art. 22, III |
| Órgão público equiparado a empresa | Lei nº 8.212/1991, art. 15, I |

## Imposto de renda

| Regra | Fundamento |
|---|---|
| Retenção sobre pagamento de pessoa jurídica a pessoa física, com soma dos pagamentos do mês | Lei nº 7.713/1988, art. 7º, II e § 1º |
| Tabela progressiva mensal | Lei nº 11.482/2007, com a redação da Lei nº 15.191/2025 |
| Deduções: INSS, dependentes (R$ 189,59) e pensão alimentícia | Lei nº 9.250/1995, art. 4º |
| Desconto simplificado de R$ 607,20, quando mais vantajoso | Lei nº 9.250/1995, art. 4º, § 2º |
| Redução que zera o imposto até R$ 5.000,00 e diminui até R$ 7.350,00 | Lei nº 9.250/1995, art. 3º-A, incluído pela Lei nº 15.270/2025 |
| Dispensa de retenção de até R$ 10,00 | Lei nº 9.430/1996, art. 67 |

A redução é calculada sobre o rendimento bruto, não sobre a base de cálculo. A previdência privada não entra: a dedução mensal pressupõe vínculo empregatício ou condição de administrador ou aposentado (art. 4º, § 1º).

## ISS

| Regra | Fundamento |
|---|---|
| Base: preço do serviço | Lei Complementar nº 116/2003, art. 7º |
| Alíquota entre 2% e 5% | Lei Complementar nº 116/2003, arts. 8º, II, e 8º-A |
| Retenção pelo contratante, conforme a lei municipal | Lei Complementar nº 116/2003, art. 6º |
| Taxa anual fixa para trabalho pessoal | Decreto-Lei nº 406/1968, art. 9º, § 1º, e lei municipal |

A taxa anual é paga pelo consultor. A calculadora divide o valor pelo número de meses informado (12 por padrão), soma ao líquido e só então apura o bruto. Assim, o imposto de renda e o INSS sobre essa parcela também ficam cobertos.

## CBS e IBS

| Regra | Fundamento |
|---|---|
| Profissional autônomo é contribuinte | Lei Complementar nº 214/2025, art. 21 |
| Nanoempreendedor não é contribuinte | Lei Complementar nº 214/2025, art. 26, IV |
| Base sem CBS, IBS e o ISS incidente na operação | Lei Complementar nº 214/2025, art. 12 |
| Redução de 30% para 18 profissões com conselho | Lei Complementar nº 214/2025, art. 127 |
| 2026: teste, com recolhimento dispensado a quem cumpre as obrigações acessórias | Lei Complementar nº 214/2025, arts. 343, 346 e 348 |
| 2027: CBS de referência de 10,5%, menos 0,1 ponto percentual | Resolução do Senado Federal nº 61/2026; Lei Complementar nº 214/2025, art. 347 |
| 2027: IBS de 0,1%, metade estadual e metade municipal | Lei Complementar nº 214/2025, art. 344 |
| Redutor de 39,7% da CBS nas compras públicas | Lei Complementar nº 214/2025, art. 472; Resolução do Senado Federal nº 61/2026 |
| IBS destinado ao ente comprador; CBS permanece com a União até 2028 | Lei Complementar nº 214/2025, arts. 372 e 473 |

Alíquotas efetivas em 2027, CBS e IBS somados:

| Situação | Compra pública | Empresa |
|---|---|---|
| Profissão com redução | 4,4598% | 7,35% |
| Demais profissões | 6,3712% | 10,5% |

O redutor de compra pública tem exceções no art. 472, como a compra presencial com dispensa de licitação. A calculadora não as trata.

## Interpretações adotadas

São pontos em que a lei não é expressa ou as fontes divergem. Convém reavaliá-los quando houver ato oficial.

1. CBS e IBS ficam fora da base do ISS, do INSS e do imposto de renda, por serem cobrados por fora do preço.
2. A taxa anual de ISS não é excluída da base da CBS e do IBS, porque não incide sobre a operação.
3. O redutor de compra pública alcança só a CBS, como diz a Resolução nº 61/2026. O programa oficial da Receita Federal o aplica também ao IBS. Para mudar, altere `redutorAlcancaIbs` em `js/parametros.js`.
4. CBS e IBS são acrescidos ao bruto e pagos pelo contratante. Contrato assinado com preço fechado pode exigir a opção "Este valor já inclui CBS e IBS" ou pedido de reequilíbrio (Lei Complementar nº 214/2025, arts. 373 e 374).
