// Projeto do Firebase que sincroniza os celulares. Com null, o app salva só no navegador.
// Estes valores são públicos por natureza: quem protege os dados são as regras em firestore.rules.
window.firebaseConfig ??= {
  apiKey: 'AIzaSyCctaZZcx8b_U8YxYRLIayvQGt-eD7B5VI',
  authDomain: 'casamento-lari.firebaseapp.com',
  projectId: 'casamento-lari',
  storageBucket: 'casamento-lari.firebasestorage.app',
  messagingSenderId: '66064787588',
  appId: '1:66064787588:web:5fb797ec997319983f3ad1',
};
