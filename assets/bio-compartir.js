const url="https://goodbyevyou.github.io/clubnocturno-research/bio/";
const feedback=document.getElementById("feedback");
document.getElementById("copy").addEventListener("click",async()=>{
 try{
  if(navigator.share){await navigator.share({title:"Club Nocturno",url});return;}
  await navigator.clipboard.writeText(url);
  feedback.textContent="Enlace copiado.";
 }catch(error){if(error.name!=="AbortError")feedback.textContent=url;}
});
