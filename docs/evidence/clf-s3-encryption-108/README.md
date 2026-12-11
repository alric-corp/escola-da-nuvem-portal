# Evidências · #108 · Criptografia do Amazon S3

As capturas usam o modo demonstração com dados fictícios (`DEMO101`), num servidor estático local. Não há chamada à API, login real nem dados de alunos. O script `medir.mjs` gera as capturas e o arquivo `medicoes.json`:

```sh
python3 scripts/build_frontend.py
node docs/evidence/clf-s3-encryption-108/medir.mjs --dist frontend/dist --out docs/evidence/clf-s3-encryption-108 --capture
```

## Variantes

As seis variantes combinam largura, tema e tamanho de texto: 1440 px Claro e Escuro, 390 px Claro e Escuro, 320 px Claro, e 320 px Escuro com texto a 200%.

Em cada variante, as capturas são:
- `<variante>-transito-repouso.jpg`: os dois percursos e as notas sobre `aws:SecureTransport` e os endpoints de website;
- `<variante>-<método>.jpg`: o seletor com o painel de cada método (`client-side`, `sse-s3`, `sse-kms`, `sse-c`, `dsse-kms`);
- `<variante>-comparacao.jpg`: a tabela do aprofundamento, aberta;
- `<variante>-cenario.jpg`: o cenário 4, verificado depois de uma escolha errada.

## Resultado

`medicoes.json` registra, para cada variante:
- só o painel do método escolhido aparece;
- a quantidade de camadas é 2 no DSSE-KMS e 1 nos demais;
- nenhuma palavra fica partida entre linhas (a quebra logo depois de um hífen da própria palavra é permitida);
- não há rolagem horizontal nem erros de página;
- a comparação tem cinco linhas;
- o retorno do cenário fica vazio até a tentativa.

Resultado da execução: `OK: 6 variantes, 5 métodos cada, sem rolagem horizontal, palavras partidas ou erros.`
