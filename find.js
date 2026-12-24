/* The archive's one tool: type, and lines that do not match go away. A word in the address (?q=tigris) is typed for you. Without scripts the field is not shown. */
(function(){var q=document.getElementById('q'),G=[].slice.call(document.querySelectorAll('.g'));if(!q)return;q.parentNode.hidden=false;var N=document.getElementById('none');
var n=function(s){return s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');};
G.forEach(function(g){g.l=[].slice.call(g.querySelectorAll('li'));g.l.forEach(function(l){l.k=n(l.textContent+' '+l.dataset.k);});});
var go=function(){var w=n(q.value).split(/\s+/).filter(Boolean);G.forEach(function(g){var c=0;g.l.forEach(function(l){l.hidden=!w.every(function(x){return l.k.indexOf(x)>=0;});if(!l.hidden)c++;});g.hidden=!c;});if(N)N.hidden=G.some(function(g){return !g.hidden;});};
q.addEventListener('input',go);
var p=new URLSearchParams(location.search),v=p.get('q')||(p.get('kind')||'').split('-')[0];if(v){q.value=v;go();}})();
