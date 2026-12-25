# aplicativo-de-planejamento-de-casamento-e-lua-de-mel

App para o casal planejar o casamento e a lua de mel: barras de 0 a 100% pago, parcelas da noiva e do noivo, custos fixos e móveis, entradas, reserva de emergência, planilha da viagem, tarefas, convidados e cronograma do dia.

- `index.html`: o app inteiro (HTML, CSS e JavaScript, sem etapa de build).
- `testes/calculos.js`: testa as contas. Rode com `node testes/calculos.js`.
- `testes/navegador.js`: usa o app num navegador com um banco simulado. Precisa do Playwright. Rode com `node testes/navegador.js`.

O app roda como artifact do Claude e guarda os dados no banco do artifact (`db`). Aberto direto do arquivo, ele não salva nada. Os dados do casal não ficam neste repositório.
