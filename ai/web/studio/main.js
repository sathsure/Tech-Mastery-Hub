const params=new URLSearchParams(location.search);
if(location.hash.startsWith('#atlas'))location.replace('/?view=home'+location.hash);
const page=({concepts:'concepts',explorer:'explorer',brain:'explorer'})[params.get('view')] || 'playground';
document.querySelectorAll('.view-pane').forEach(pane=>pane.classList.toggle('hidden',pane.id!=='view-'+page));
if(page==='playground')await import('./architecture.js');
else if(page==='concepts')await import('./concepts.js');
else await import('./explorer.js');
