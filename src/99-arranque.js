/* ============ ARRANQUE ============
   Si la página se vuelve a publicar mientras alguien juega, claude.hot devuelve el avance y vuelve al mapa. */
mide();son();
const arranca=d=>{if(d?.S)Object.assign(S,d.S);son();if(d?.cap>=0)mapa();else inicio();requestAnimationFrame(t=>{ult=t;bucle(t)})};
window.claude?.hot?.snapshot(()=>({S,cap:enCap}));
if(window.claude?.hot?.ready)window.claude.hot.ready(arranca);else arranca(window.claude?.hot?.data??{});
