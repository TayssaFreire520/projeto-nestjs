import jwt from 'jsonwebtoken';
const SEGREDO = 'segredo-so-do-laboratorio';
const b64 = (txt) => JSON.parse(Buffer.from(txt, 'base64url').toString());
// 1) Emitir um token
const token = jwt.sign({ sub: '123', email: 'elisa@empresa.com' }, SEGREDO, {
  expiresIn: '1d',
});
const [h, p, s] = token.split('.');
console.log('1) token com 3 partes?', token.split('.').length === 3);
console.log(' header :', b64(h));
console.log(' payload :', b64(p));
console.log(' assinatura:', s.slice(0, 20) + '...');
// 2) exp = iat + 86400 (1 dia em segundos)
const dados = b64(p);
console.log('2) exp - iat =', dados.exp - dados.iat);
// 3) Verificar com a chave certa
console.log('3) verify (chave certa):', jwt.verify(token, SEGREDO).email);
// 4) Adulterar o payload e manter a assinatura
const falso = Buffer.from(
  JSON.stringify({ ...dados, email: 'hacker@empresa.com' }),
).toString('base64url');
try {
  jwt.verify(`${h}.${falso}.${s}`, SEGREDO);
} catch (e) {
  console.log('4) token adulterado:', e.message);
}
// 5) Chave errada
try {
  jwt.verify(token, 'outra-chave');
} catch (e) {
  console.log('5) chave errada :', e.message);
}
// 6) Token expirado (expiresIn negativo = já nasce vencido)
const vencido = jwt.sign({ sub: '123' }, SEGREDO, {
  expiresIn: -10,
});
try {
  jwt.verify(vencido, SEGREDO);
} catch (e) {
  console.log('6) token expirado :', e.message);
}
