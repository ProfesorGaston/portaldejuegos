/* PORTAL DE JUEGOS - PROF. GASTÓN
   Si entran desde un celular o tablet Android, avisa que hay una actualización de la app:
   se puede bajar el APK o entrar a la página como siempre.
   La fecha y las novedades se cambian en version.json. En compu, iPhone y adentro de la app no hace nada. */
(function(){
  var AUTOMATICA = false;               // true = la descarga arranca sola la primera vez
  var ARCHIVO = 'PortalDeJuegos.apk';   // tiene que estar al lado de index.html
  var DIAS = 7;                         // si eligen entrar a la página, cuántos días esperar para volver a avisar (si hay versión nueva, avisa igual)

  var ua = navigator.userAgent;
  if(!/Android/i.test(ua) || /; wv\)/.test(ua)) return;
  if(window.top !== window || (window.matchMedia && matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)) return;
  function lee(k){ try{ return +localStorage.getItem(k) || 0; }catch(e){ return 0; } }
  function anota(k, v){ try{ localStorage.setItem(k, v); }catch(e){} }
  function limpio(t){ return String(t).replace(/[&<>"]/g, function(c){ return '&#'+c.charCodeAt(0)+';'; }); }
  function fecha(f){
    var p = String(f||'').split('-'), M = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    return p.length === 3 && M[p[1]-1] ? (+p[2])+' de '+M[p[1]-1]+' de '+p[0] : '';
  }

  function arma(v){
    var n = +v.version || 0;
    if(lee('app_version_avisada') >= n && Date.now() - lee('app_ofrecida') < DIAS*864e5) return;
    function visto(){ anota('app_ofrecida', Date.now()); anota('app_version_avisada', n); }
    var c = document.createElement('div'); c.id = 'bajar-app';
    c.setAttribute('role','dialog'); c.setAttribute('aria-modal','true'); c.setAttribute('aria-labelledby','bajar-app-t');
    c.innerHTML = '<style>'+
      '#bajar-app{position:fixed;inset:0;z-index:2147483000;overflow:auto;background:#2b1f7a;color:#fff;font:500 17px/1.4 system-ui,Roboto,sans-serif;display:flex;padding:22px}'+
      '#bajar-app>div{margin:auto;width:100%;max-width:400px;text-align:center}'+
      '#bajar-app img{width:84px;height:84px;object-fit:contain}'+
      '#bajar-app h2{font-size:29px;line-height:1.1;font-weight:900;margin:12px 0 10px;color:#fff}#bajar-app p{margin:0;color:#e4e0ff}'+
      '#bajar-app .f{display:inline-block;background:#2ee6c8;color:#0b2b3a;font-weight:800;border-radius:99px;padding:4px 16px 5px}'+
      '#bajar-app ul{list-style:none;margin:18px 0 0;padding:0}#bajar-app ul li{margin:4px 0;color:#fff}'+
      '#bajar-app a,#bajar-app button{display:block;box-sizing:border-box;width:100%;border:0;border-radius:99px;padding:16px;font:800 18px/1.2 system-ui,Roboto,sans-serif;text-decoration:none;cursor:pointer}'+
      '#bajar-app a{background:#ffcf33;color:#1b1440;margin-top:22px}#bajar-app button{background:rgba(255,255,255,.16);color:#fff;margin-top:12px}'+
      '#bajar-app ol{display:none;text-align:left;margin:20px 0 0;padding:14px 16px 14px 38px;border-radius:18px;background:rgba(0,0,0,.28)}#bajar-app ol li{margin:5px 0}#bajar-app.bajando ol{display:block}#bajar-app.bajando ul{display:none}'+
      '</style><div><img src="logo.png" alt=""><h2 id="bajar-app-t">Encontramos una nueva actualización</h2>'+(fecha(v.fecha) ? '<p class="f">'+fecha(v.fecha)+'</p>' : '')+
      '<ul>'+(v.novedades||[]).map(function(t){ return '<li>'+limpio(t)+'</li>'; }).join('')+'</ul>'+
      '<a href="'+ARCHIVO+'?v='+n+'" download="'+ARCHIVO+'">Descargar la actualización</a><button type="button">Entrar a la página</button>'+
      '<ol><li>Si el celular pregunta, aceptá la descarga.</li><li>Abrí el archivo cuando termine.</li><li>Si te lo pide, permití instalar desde el navegador.</li><li>Tocá Instalar o Actualizar. No se pierde el progreso.</li></ol></div>';
    var a = c.querySelector('a');
    a.addEventListener('click', function(){ c.classList.add('bajando'); a.textContent = 'Descargar de nuevo'; visto(); });
    c.querySelector('button').addEventListener('click', function(){ visto(); c.remove(); document.documentElement.style.overflow = ''; });
    document.body.appendChild(c); document.documentElement.style.overflow = 'hidden';
    if(AUTOMATICA && lee('app_bajada_sola') < n){ anota('app_bajada_sola', n); setTimeout(function(){ a.click(); }, 800); }
  }
  fetch('version.json', {cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(v){
    if(document.body) arma(v); else document.addEventListener('DOMContentLoaded', function(){ arma(v); });
  }).catch(function(){});
})();
