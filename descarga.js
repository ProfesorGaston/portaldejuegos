/* PORTAL DE JUEGOS - PROF. GASTÓN
   Si entran desde un celular o tablet Android, ofrece bajar la app.
   En compu, iPhone y adentro de la app no hace nada. */
(function(){
  var AUTOMATICA = false;               // true = la descarga arranca sola la primera vez
  var ARCHIVO = 'PortalDeJuegos.apk';   // tiene que estar al lado de index.html
  var DIAS = 7;                         // si dicen que no, cuántos días esperar para volver a ofrecerla

  var ua = navigator.userAgent;
  if(!/Android/i.test(ua) || /; wv\)/.test(ua)) return;
  if(window.top !== window || (window.matchMedia && matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)) return;
  function lee(k){ try{ return +localStorage.getItem(k) || 0; }catch(e){ return 0; } }
  function anota(k){ try{ localStorage.setItem(k, Date.now()); }catch(e){} }
  if(Date.now() - lee('app_ofrecida') < DIAS*864e5) return;

  function arma(){
    var c = document.createElement('div'); c.id = 'bajar-app';
    c.setAttribute('role','dialog'); c.setAttribute('aria-modal','true'); c.setAttribute('aria-label','Bajar la app');
    c.innerHTML = '<style>'+
      '#bajar-app{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#2b1f7a;color:#fff;font:500 17px/1.4 system-ui,Roboto,sans-serif;display:flex;padding:24px}'+
      '#bajar-app>div{margin:auto;width:100%;max-width:400px;text-align:center}'+
      '#bajar-app img{width:96px;height:96px;object-fit:contain}'+
      '#bajar-app h2{font-size:29px;line-height:1.1;font-weight:900;margin:14px 0 8px;color:#fff}#bajar-app p{margin:0;color:#e4e0ff}'+
      '#bajar-app a,#bajar-app button{display:block;box-sizing:border-box;width:100%;border:0;border-radius:99px;padding:16px;font:800 18px/1.2 system-ui,Roboto,sans-serif;text-decoration:none;cursor:pointer}'+
      '#bajar-app a{background:#ffcf33;color:#1b1440;margin-top:24px}#bajar-app button{background:rgba(255,255,255,.16);color:#fff;margin-top:12px}'+
      '#bajar-app ol{display:none;text-align:left;margin:22px 0 0;padding:16px 16px 16px 38px;border-radius:18px;background:rgba(0,0,0,.28)}#bajar-app li{margin:5px 0}#bajar-app.bajando ol{display:block}'+
      '</style><div><img src="logo.png" alt=""><h2>Portal de Juegos tiene app</h2><p>Es gratis y pesa menos de 6 MB.</p>'+
      '<a href="'+ARCHIVO+'" download>Descargar la app</a><button type="button">Jugar acá, sin instalar</button>'+
      '<ol><li>Si el celular pregunta, aceptá la descarga.</li><li>Abrí el archivo cuando termine.</li><li>Si te lo pide, permití instalar desde el navegador.</li><li>Tocá Instalar.</li></ol></div>';
    var a = c.querySelector('a');
    a.addEventListener('click', function(){ c.classList.add('bajando'); a.textContent = 'Descargar de nuevo'; anota('app_ofrecida'); });
    c.querySelector('button').addEventListener('click', function(){ anota('app_ofrecida'); c.remove(); document.documentElement.style.overflow = ''; });
    document.body.appendChild(c); document.documentElement.style.overflow = 'hidden';
    if(AUTOMATICA && !lee('app_bajada_sola')){ anota('app_bajada_sola'); setTimeout(function(){ a.click(); }, 800); }
  }
  if(document.body) arma(); else document.addEventListener('DOMContentLoaded', arma);
})();
