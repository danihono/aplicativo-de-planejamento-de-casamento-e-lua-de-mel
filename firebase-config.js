// Cole aqui o bloco firebaseConfig do projeto. Enquanto for null, o app salva só no navegador.
// Estes valores são públicos por natureza: quem protege os dados são as regras em firestore.rules.
window.firebaseConfig ??= null;
