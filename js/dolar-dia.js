/* Dólar oficial (venta) del día para Productos Ganadores: USD 32,90 (oferta) y USD 47 (tachado) -> pesos.
   Redondeado a $100, igual que las apps. Si la cotización no responde, devuelve null y cada página
   deja el precio en pesos de respaldo que ya traía. Caché de 1 h en el navegador. */
(function () {
  var KEY = 'ct_tc_oficial', TTL = 3600 * 1000, prom = null;
  var USD_OFERTA = 32.90, USD_LISTA = 47;
  function r100(n) { return Math.round(n / 100) * 100; }
  function leer() {
    try { var o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && o.tc > 100 && o.tc < 100000 && Date.now() - o.t < TTL) return o.tc; } catch (e) {}
    return null;
  }
  function tc() {
    if (prom) return prom;
    var c = leer();
    if (c) { prom = Promise.resolve(c); return prom; }
    var pedido = fetch('https://dolarapi.com/v1/dolares/oficial').then(function (r) { return r.json(); }).then(function (d) {
      var v = Number(d && d.venta);
      if (!(v > 100 && v < 100000)) return null;
      try { localStorage.setItem(KEY, JSON.stringify({ tc: v, t: Date.now() })); } catch (e) {}
      return v;
    });
    prom = Promise.race([pedido, new Promise(function (res) { setTimeout(function () { res(null); }, 2500); })]).catch(function () { return null; });
    return prom;
  }
  window.CTDolar = {
    tc: tc,
    usdOferta: USD_OFERTA, usdLista: USD_LISTA,
    // { tc, tachado, final } en pesos, o null si no hay cotización
    precioPG: function () {
      return tc().then(function (t) { return t ? { tc: t, tachado: r100(USD_LISTA * t), final: r100(USD_OFERTA * t) } : null; });
    }
  };
})();
