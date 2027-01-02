/* 시험용 구글 로그인: firebase-auth.js 대신 들어간다. 로그인하면 데이터베이스 연결에도 표(JWT 모양)를 건네므로
   fake-live.js가 그 표에서 누구인지 읽는다. 새로 고쳐도 로그인이 남아 있도록 localStorage에 적어 둔다 (진짜는 IndexedDB)
   window.__popup = 'auth/popup-blocked' 이면 그 에러를 내고, window.__uid 로 누가 로그인할지 고른다 */
const SDK = 'https://www.gstatic.com/firebasejs/13.5.1/';
exports.code = `
import { _registerComponent } from '${SDK}firebase-app.js';
const b64 = o => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\\+/g, '-').replace(/\\//g, '_'), ticket = uid => [b64({ alg: 'none' }), b64({ sub: uid, iat: Math.floor(Date.now() / 1000) }), 'x'].join('.');
let user = null, made = false; const ears = new Set(); try { const u = localStorage.getItem('firebase.stub'); if (u) user = { uid: u }; } catch { /* 막힘 */ }
const tell = () => ears.forEach(f => f(user ? ticket(user.uid) : null));
const inner = { getUid: () => user && user.uid, getToken: async () => user ? { accessToken: ticket(user.uid) } : null, addAuthTokenListener(f) { ears.add(f); f(user ? ticket(user.uid) : null); }, removeAuthTokenListener(f) { ears.delete(f); } };
const auth = { languageCode: '', get currentUser() { return user; }, authStateReady: async () => { await new Promise(r => setTimeout(r, 30)); } };
export const getAuth = () => { if (!made) { made = true; _registerComponent({ name: 'auth-internal', type: 'PRIVATE', instantiationMode: 'LAZY', multipleInstances: false, serviceProps: {}, onInstanceCreated: null, instanceFactory: () => inner }); } return auth; };
export class GoogleAuthProvider {}
export const signInWithPopup = async () => { if (window.__popup) throw Object.assign(new Error('x'), { code: window.__popup }); user = { uid: window.__uid || 'u1' }; localStorage.setItem('firebase.stub', user.uid); tell(); return { user }; };
export const signOut = async () => { user = null; localStorage.removeItem('firebase.stub'); tell(); };
export const onAuthStateChanged = (a, f) => { f(user); return () => {}; };
`;
exports.on = ctx => ctx.route(/firebase-auth\.js/, r => r.fulfill({ contentType: 'text/javascript', headers: { 'access-control-allow-origin': '*' }, body: exports.code }));
