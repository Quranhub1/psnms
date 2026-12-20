(function(){
const API="https://prosper-shs-api.kaigwaakram123.workers.dev";
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalizeImageSlot=value=>{const slot=String(value||"").trim().toLowerCase().replace(/\\s+/g,"-").replace(/hero-corses-oered/g,"hero-courses-offered").replace(/hero-camps-gallery/g,"gallery-hero-background");const aliases={"contact-hero-background":"hero-contact-us","contact-us-hero-background":"hero-contact-us","hero-contact":"hero-contact-us","about-hero-background":"hero-about-us","about-us-hero-background":"hero-about-us"};return aliases[slot]||slot;};
const imageSrc=image=>{if(!image)return "";if(/^https?:\/\//i.test(image))return image;if(image.startsWith("/api/media/"))return API+image;const path=image.replace(/^\/+/, "").replace(/^static:/, "");let mediaKey=path;try{mediaKey=decodeURIComponent(path);}catch{}if(mediaKey==="uploads"||mediaKey.startsWith("uploads/"))return API+"/api/media/"+encodeURIComponent(mediaKey);return "https://cdn.jsdelivr.net/gh/Quranhub1/psnms@main/"+path;};
function installImageFallback(){if(window.__prosperImageFallback)return;window.__prosperImageFallback=true;document.addEventListener("error",event=>{const img=event.target;if(!(img instanceof HTMLImageElement)||img.dataset.fallbackAttempted)return;const src=img.currentSrc||img.src;if(src.includes("cdn.jsdelivr.net/gh/Quranhub1/psnms@main/")){img.dataset.fallbackAttempted="1";img.src=src.replace("https://cdn.jsdelivr.net/gh/Quranhub1/psnms@main/","https://raw.githubusercontent.com/Quranhub1/psnms/main/");}},true);}
async function init(){
 installImageFallback();
 try{
  const response=await fetch(API+"/api/public/content?fresh="+Date.now(),{headers:{"Accept":"application/json"},cache:"no-store"});
  if(!response.ok)return;
  const data=await response.json(), items=Array.isArray(data.content)?data.content:[];
  // Apply managed site images immediately after the API response, before optional
  // carousel/gallery code can interrupt the rest of CMS initialization.
  const managedImages=items.filter(x=>x&&x.type==="news"&&String(x.title||"").trim()&&(x.image||x.media_key));
  const applyManagedSiteImages=root=>{
   const scope=root||document;
   const imageTargets=[...(scope.matches&&scope.matches("[data-image-slot]")?[scope]:[]),...scope.querySelectorAll("[data-image-slot]")];
   managedImages.forEach(item=>{
    const value=item.image||item.media_key||"";
    if(!value)return;
    const src=imageSrc(value);
    imageTargets.filter(target=>normalizeImageSlot(target.dataset.imageSlot)===normalizeImageSlot(item.title)).forEach(target=>{
     if(target.dataset.managedImageSrc===src&&target.dataset.managedImageLoaded==="1")return;
     const hero=target.closest(".pagehero");
     target.hidden=false;
     target.removeAttribute("hidden");
     target.style.display="block";
     target.alt=String(item.title||"").replace(/[-]/g," ");
     target.dataset.managedImageSrc=src;
     target.onload=()=>{target.hidden=false;target.style.display="block";target.dataset.managedImageLoaded="1";};
     target.onerror=()=>{target.dataset.managedImageLoaded="0";console.error("Managed hero image could not load:",item.title,src);};
     if(hero){
      hero.style.backgroundColor="#45101a";
      hero.style.backgroundImage='linear-gradient(90deg,rgba(8,28,44,.68),rgba(8,28,44,.34)),url("'+src.replace(/"/g,"%22")+'")';
      hero.style.backgroundSize="cover";
      hero.style.backgroundPosition="center";
     }
     if(target.getAttribute("src")!==src)target.setAttribute("src",src);
     const tag=target.parentElement&&target.parentElement.querySelector(".sample-tag");
     if(tag)tag.remove();
    });
   });
  };
  applyManagedSiteImages();
  // Some page templates insert or replace hero markup after the CMS request
  // starts. Re-apply the published Admin Portal image when a matching slot
  // enters the document; do not hardcode a page-specific image URL.
  if(!window.__prosperManagedImageObserver){
   window.__prosperManagedImageObserver=new MutationObserver(mutations=>{
    mutations.forEach(mutation=>mutation.addedNodes.forEach(node=>{
     if(node.nodeType!==1)return;
     if(node.matches?.("[data-image-slot]"))applyManagedSiteImages(node.parentElement||document);
     else if(node.querySelector?.("[data-image-slot]"))applyManagedSiteImages(node);
    }));
   });
   window.__prosperManagedImageObserver.observe(document.documentElement,{childList:true,subtree:true});
  }
  const slides=items.filter(x=>x.type==="slides"&&(x.group_key||"home")==="home"&&x.image);
  if(slides.length){
   const root=document.querySelector(".carousel-hero");
   if(root){
    const track=root.querySelector(".hero-track");
    if(track){
     track.innerHTML=slides.map((s,i)=>'<article class="hero-slide'+(i===0?' is-active':'')+'" aria-hidden="'+(i===0?'false':'true')+'"><img class="hero-background" src="'+imageSrc(s.image)+'" alt="" '+(i===0?'fetchpriority="high" decoding="async"':'loading="lazy" decoding="async"')+'><div class="hero-shade"></div><div class="container hero-copy"><span class="eyebrow">'+esc((s.body||"").split(" — ")[0])+'</span><h1>'+esc(s.title)+'</h1><p>'+esc((s.body||"").split(" — ").slice(1).join(" — "))+'</p><div class="actions"><a class="btn gold" href="apply.html">Apply / Enquire Now →</a><a class="btn outline" href="programs.html">Explore Programmes</a></div></div></article>').join("");
     const dots=root.querySelector(".hero-dots");if(dots)dots.innerHTML=slides.map((s,i)=>'<button type="button" class="hero-dot'+(i===0?' is-active':'')+'" aria-label="Show slide '+(i+1)+'" aria-pressed="'+(i===0?'true':'false')+'"></button>').join("");
     let current=0,timer=null;const all=[...track.querySelectorAll(".hero-slide")],buttons=[...root.querySelectorAll(".hero-dot")];
     function show(n){all[current].classList.remove("is-active");all[current].setAttribute("aria-hidden","true");current=(n+all.length)%all.length;all[current].classList.add("is-active");all[current].setAttribute("aria-hidden","false");buttons.forEach((b,i)=>{b.classList.toggle("is-active",i===current);b.setAttribute("aria-pressed",String(i===current))})}
     buttons.forEach((b,i)=>b.addEventListener("click",()=>{show(i);restart()}));
     root.querySelector(".hero-prev")?.addEventListener("click",()=>{show(current-1);restart()});
     root.querySelector(".hero-next")?.addEventListener("click",()=>{show(current+1);restart()});
     function restart(){if(timer)clearInterval(timer);if(!matchMedia("(prefers-reduced-motion: reduce)").matches)timer=setInterval(()=>show(current+1),6500)}
     restart();
    }
   }
  }
  document.querySelectorAll("[data-image-slot]").forEach(target=>{if(!target.getAttribute("src")){target.hidden=true;const wrapper=target.closest(".card-top,.visual,.tile");if(wrapper)wrapper.hidden=true;}});
  const galleryPage=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  const galleryRoot=document.querySelector(".gallery");
  if(galleryRoot&&galleryPage==="gallery.html"){
   const galleryItems=items.filter(x=>x.image&&((x.type==="news"&&x.group_key==="gallery")||(x.type==="slides"&&["campus","student-life","facilities"].includes(x.group_key))));
   const uniqueGallery=[...new Map(galleryItems.map(x=>[x.id||x.group_key+"-"+x.title,x])).values()];
   if(uniqueGallery.length){
    galleryRoot.classList.add("cms-gallery-grid");
    galleryRoot.insertAdjacentHTML("beforeend",uniqueGallery.map(x=>'<article class="gallery-card"><div class="gallery-card-image"><img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="'+esc(x.title)+'"></div><div class="gallery-card-copy"><h3>'+esc(x.title)+'</h3><p>'+esc(x.body||"St. Prosper College of Health Sciences campus and learning.")+'</p></div></article>').join(""));
   }else if(!galleryRoot.querySelector(".gallery-photo")){
    galleryRoot.innerHTML='<div class="gallery-empty"><h3>Gallery images are being prepared</h3><p>Please check back shortly.</p></div>';
   }
  }else if(galleryRoot&&!galleryRoot.classList.contains("campus-life-marquee")){
   const gallery=items.filter(x=>x.type==="news"&&x.group_key==="gallery"&&x.image);
   if(gallery.length)galleryRoot.innerHTML=gallery.map(x=>'<div class="tile"><img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="'+esc(x.title)+'"><span>'+esc(x.title)+' <small>'+esc(x.body)+'</small></span></div>').join("");
  }
  const page=(location.pathname.split("/").pop()||"index.html").toLowerCase();
  if(page==="staff-directory.html"){
   const root=document.getElementById("staff-directory-content");
   if(root){
    const profiles=items.filter(x=>x.type==="slides"&&x.group_key==="staff"&&x.published!==0&&x.image).sort((a,b)=>(Number(a.sort_order)||0)-(Number(b.sort_order)||0)).slice(0,4);
    if(!profiles.length){
     root.innerHTML='<div class="empty"><h3>Staff profiles are being prepared</h3><p>There is no approved information to display at present. Please check again later or contact the school office.</p></div>';
    }else{
     root.innerHTML='<div class="cms-carousel"><div class="cms-carousel-heading"><div><span class="eyebrow">St. Prosper College of Health Sciences</span><h2>Meet our team</h2></div>'+(profiles.length>1?'<div class="cms-carousel-controls"><button type="button" class="staff-directory-prev" aria-label="Previous staff profile">‹</button><button type="button" class="staff-directory-next" aria-label="Next staff profile">›</button></div>':'')+'</div><div class="cms-carousel-track">'+profiles.map(x=>{const parts=(x.body||"").split(" — ");return '<article class="card staff-profile-card"><div class="card-top"><img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="'+esc(x.title)+'"></div><div class="card-body"><h3>'+esc(x.title)+'</h3>'+(parts[0]?'<span class="eyebrow">'+esc(parts[0])+'</span>':'')+'<p>'+esc(parts.slice(1).join(" — "))+'</p></div></article>';}).join("")+'</div></div>';
     const track=root.querySelector(".cms-carousel-track");
     root.querySelector(".staff-directory-prev")?.addEventListener("click",()=>track.scrollBy({left:-Math.max(track.clientWidth*.85,260),behavior:"smooth"}));
     root.querySelector(".staff-directory-next")?.addEventListener("click",()=>track.scrollBy({left:Math.max(track.clientWidth*.85,260),behavior:"smooth"}));
    }
   }
  }
  const schoolLocation=items.find(x=>x.type==="news"&&x.group_key==="school-location"&&x.published!==0);
  if(schoolLocation&&["contact.html","index.html"].includes(page)&&!document.getElementById("school-location")){
   const address=schoolLocation.title||"",directions=schoolLocation.url||("https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(address));
   const coords=(directions.match(/[?&]query=(-?\d+(?:\.\d+)?)(?:%2C|,)(-?\d+(?:\.\d+)?)/i)||[]);
   const pin=coords.length?coords[1]+","+coords[2]:address,embed="https://www.google.com/maps?q="+encodeURIComponent(pin)+"&output=embed";
   const section=document.createElement("section");section.className="section cms-school-location";section.id="school-location";
   section.innerHTML='<div class="container"><div class="heading"><span class="eyebrow">Find us</span><h2>Our Location</h2><p>'+esc(address)+'</p>'+(schoolLocation.body?'<p>'+esc(schoolLocation.body)+'</p>':'')+'</div><div class="cms-school-map"><iframe title="Google Map showing St. Prosper College of Health Sciences location" src="'+embed+'" loading="lazy" decoding="async" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe></div><div class="actions" style="justify-content:center;margin-top:18px"><a class="btn primary" href="'+esc(directions)+'" target="_blank" rel="noopener noreferrer">Get directions on Google Maps ↗</a></div></div>';
   const footer=document.querySelector(".footer");if(footer)footer.parentNode.insertBefore(section,footer);else document.getElementById("app")?.appendChild(section);
  }
  const admissionsNotice=items.filter(x=>x.type==="news"&&x.group_key==="admissions-2027").slice(-1)[0];
  if(admissionsNotice&&["index.html","admissions.html","apply.html","news.html"].includes(page)){
   const main=document.querySelector("#main-content");
   if(main){
    const parts=(admissionsNotice.body||"").split(" — "),publishedDate=parts.shift()||"",noticeCopy=parts.join(" — ");
    const section=document.createElement("section");section.className="cms-admissions-notice";
    section.innerHTML='<div class="container"><div class="cms-admissions-notice-card"><div class="cms-admissions-notice-content"><span class="cms-admissions-notice-label">Official Admissions Notice · 2027</span><h2>'+esc(admissionsNotice.title)+'</h2>'+(publishedDate?'<p class="cms-admissions-notice-date">Published '+esc(publishedDate)+'</p>':'')+'<p>'+esc(noticeCopy)+'</p><a class="btn primary" href="'+esc(admissionsNotice.url||"apply.html")+'">Apply / Enquire Now →</a></div></div></div>';
    const hero=main.querySelector(".carousel-hero,.pagehero");
    if(hero)hero.insertAdjacentElement("afterend",section);else main.insertAdjacentElement("afterbegin",section);
   }
  }
  const pageGroups={
   "index.html":["admissions","campus","student-life","facilities"],
   "admissions.html":["admissions"],
   "apply.html":["admissions"],
   "gallery.html":["campus","student-life","facilities"],
   "about.html":["campus","facilities"],
   "students-guild.html":["student-life"],
   "cocurricular.html":["student-life"]
  };
  const allowedGroups=pageGroups[page]||[];
  const namedGroups=[...new Set(items.filter(x=>x.type==="slides"&&(x.group_key||"home")!=="home").map(x=>x.group_key))];
  namedGroups.forEach(group=>{
   if(!allowedGroups.includes(group))return;
   const groupSlides=items.filter(x=>x.type==="slides"&&x.group_key===group&&x.image);
   if(!groupSlides.length)return;
   const section=document.createElement("section");section.className="section soft cms-carousel";section.dataset.cmsCarousel=group;
   const heading=group.replace(/-/g," ").replace(/\b\w/g,m=>m.toUpperCase());
   section.innerHTML='<div class="container"><div class="heading cms-carousel-heading"><div><span class="eyebrow">St. Prosper College of Health Sciences highlights</span><h2>'+esc(heading)+'</h2></div><div class="cms-carousel-controls"><button type="button" class="cms-carousel-prev" aria-label="Previous '+esc(heading)+' slide">‹</button><button type="button" class="cms-carousel-next" aria-label="Next '+esc(heading)+' slide">›</button></div></div><div class="cms-carousel-track">'+groupSlides.map(x=>'<article class="card"><div class="card-top"><img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="'+esc(x.title)+'"></div><div class="card-body"><h3>'+esc(x.title)+'</h3><p>'+esc(x.body)+'</p></div></article>').join("")+'</div></div>';
   const track=section.querySelector(".cms-carousel-track");
   section.querySelector(".cms-carousel-prev").addEventListener("click",()=>track.scrollBy({left:-Math.max(track.clientWidth*.85,260),behavior:"smooth"}));
   section.querySelector(".cms-carousel-next").addEventListener("click",()=>track.scrollBy({left:Math.max(track.clientWidth*.85,260),behavior:"smooth"}));
   const footer=document.querySelector(".footer");if(footer)footer.parentNode.insertBefore(section,footer);
  });
  const partners=items.filter(x=>x.type==="partners"&&x.group_key!=="homepage-partners"&&x.published!==0&&x.image), homePartners=items.filter(x=>x.type==="partners"&&x.group_key==="homepage-partners"&&x.published!==0&&x.image), news=items.filter(x=>x.type==="news"&&x.group_key!=="gallery"&&x.group_key!=="site-images"&&x.group_key!=="admissions-2027"&&x.group_key!=="school-location"&&x.group_key!=="announcements"&&x.group_key!=="upcoming-events");
  const partnerRoot=document.getElementById("home-partner-images");
  if(partnerRoot)partnerRoot.innerHTML=homePartners.map(x=>'<article class="homepage-partner-logo">'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Visit partner institution website">':'')+'<img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="Partner institution">'+(x.url?'</a>':'')+'</article>').join("");
  const announcements=items.filter(x=>x.type==="news"&&x.group_key==="announcements"&&x.published!==0&&x.image);
  const upcomingEvents=items.filter(x=>x.type==="news"&&x.group_key==="upcoming-events"&&x.published!==0&&x.image);
  function renderNewsCards(list){return list.map(x=>{const parts=(x.body||"").split(" — "),date=parts.shift()||"",copy=parts.join(" — ");return '<article class="card"><div class="card-top"><img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="'+esc(x.title)+'"></div><div class="card-body">'+(date?'<span class="eyebrow">'+esc(date)+'</span>':'')+'<h3>'+esc(x.title)+'</h3><p>'+esc(copy)+'</p>'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">Read more ↗</a>':'')+'</div></article>';}).join("");}
  if(announcements.length&&["index.html","news.html"].includes(page)){const section=document.createElement("section");section.className="section cms-announcements";section.innerHTML='<div class="container"><div class="heading"><span class="eyebrow">Official updates</span><h2>Announcements</h2></div><div class="cards">'+renderNewsCards(announcements)+'</div></div>';const main=document.querySelector("#main-content");const hero=main?.querySelector(".carousel-hero,.pagehero");if(hero)hero.insertAdjacentElement("afterend",section);else (main||document.querySelector(".footer")?.parentNode)?.insertBefore(section,document.querySelector(".footer")||null);}
  if(upcomingEvents.length&&["index.html","events.html"].includes(page)){const section=document.createElement("section");section.className="section soft cms-upcoming-events";section.innerHTML='<div class="container"><div class="heading"><span class="eyebrow">What is coming up</span><h2>Upcoming Events</h2></div><div class="cards">'+renderNewsCards(upcomingEvents)+'</div></div>';const main=document.querySelector("#main-content");const hero=main?.querySelector(".carousel-hero,.pagehero");if(hero)hero.insertAdjacentElement("afterend",section);else (main||document.querySelector(".footer")?.parentNode)?.insertBefore(section,document.querySelector(".footer")||null);}
  if(partners.length||news.length){
   const section=document.createElement("section");section.className="section soft";section.id="live-school-updates";
   section.innerHTML='<div class="container">'+(partners.length?'<div class="heading"><span class="eyebrow">Our network</span><h2>Partner Institutions</h2><p>Hospitals and health facilities where students undertake their clinical placements.</p></div><div class="cards" id="cms-partners"></div>':'')+(news.length?'<div class="heading" style="margin-top:48px"><span class="eyebrow">Stay informed</span><h2>Latest News & Updates</h2></div><div class="cards" id="cms-news"></div>':'')+'</div>';
   const footer=document.querySelector(".footer");if(footer)footer.parentNode.insertBefore(section,footer);else document.getElementById("app")?.appendChild(section);
   const p=section.querySelector("#cms-partners");if(p)p.innerHTML=partners.map(x=>'<article class="partner-image-card">'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer" aria-label="Visit partner institution website">':'')+'<img loading="lazy" decoding="async" src="'+imageSrc(x.image)+'" alt="Partner institution">'+(x.url?'</a>':'')+'</article>').join("");
   const n=section.querySelector("#cms-news");if(n)n.innerHTML=news.map(x=>'<article class="card"><div class="card-body"><span class="eyebrow">'+esc((x.body||"").split(" — ")[0])+'</span><h3>'+esc(x.title)+'</h3><p>'+esc((x.body||"").split(" — ").slice(1).join(" — "))+'</p>'+(x.url?'<a href="'+esc(x.url)+'" target="_blank" rel="noopener">Read more ↗</a>':'')+'</div></article>').join("");
  }
 }catch(e){console.warn("St. Prosper College of Health Sciences live content unavailable; static content remains visible.",e)}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();