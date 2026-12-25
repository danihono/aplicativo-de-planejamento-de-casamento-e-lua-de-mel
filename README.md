# aplicativo-de-planejamento-de-casamento-e-lua-de-mel

App para o casal planejar o casamento e a lua de mel: barras de 0 a 100% pago, parcelas da noiva e do noivo, custos fixos e móveis, entradas, reserva de emergência, planilha da viagem, tarefas, convidados e cronograma do dia.

- `index.html`: o app inteiro (HTML, CSS e JavaScript, sem etapa de build).
- `testes/calculos.js`: testa as contas. Rode com `node testes/calculos.js`.
- `fotos/`: imagens geradas por IA (Higgsfield), sem pessoas.
- `manifest.webmanifest`, `icones/` e `sw.js`: deixam o app instalável e abrindo sem internet.
- `local.js`: guarda os dados no navegador quando o app abre fora do Claude.
- `testes/pages.js`: testa a versão do GitHub Pages. Precisa do Playwright.
- `testes/navegador.js`: usa o app num navegador com um banco simulado. Precisa do Playwright. Rode com `node testes/navegador.js`.

## Onde os dados ficam

- **GitHub Pages:** no navegador de cada aparelho (`local.js`) até ligar o Firebase. Com ele ligado, os dois celulares usam o mesmo **código do casamento** e veem os mesmos dados (`nuvem.js`), sem login.
- **Artifact do Claude:** no banco do artifact (`db`).

Os dados do casal não ficam neste repositório.

## Ligar o Firebase

1. Em <https://console.firebase.google.com>, crie um projeto. O plano grátis (Spark) basta e o Analytics não é necessário.
2. Adicione um app Web (`</>`) e copie o objeto `firebaseConfig` para `firebase-config.js`.
3. Em **Firestore Database**, crie o banco no modo de produção, em `southamerica-east1`.
4. Na aba **Regras**, cole o conteúdo de `firestore.rules` e publique.

O `firebaseConfig` é público por natureza. Quem protege os dados é o código: 20 letras e números aleatórios, que as regras não deixam listar. Quem tem o código vê e edita tudo.

Teste: com o emulador do Firestore na porta 8080, `node testes/nuvem.js <pasta com firebase e @firebase/rules-unit-testing instalados>`.
