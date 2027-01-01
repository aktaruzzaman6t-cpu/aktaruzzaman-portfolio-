const defaultData = {
  name:"Md Aktaruzzaman", role:"Computer Engineering Student · Web Developer",
  bio:"I build modern, responsive and user-friendly digital experiences, turning ideas into useful websites.",
  about:"I'm studying Computer Engineering at Dinajpur Polytechnic Institute, Bangladesh. I am interested in web development and enjoy learning technologies while building practical digital projects.",
  education:"Dinajpur Polytechnic Institute",
  skills:["HTML","CSS","JavaScript","Python","Node.js","SQL"],
  projects:[
    {title:"Raktobondhon Bangladesh",description:"A platform concept to connect blood donors with people who need blood.",demo:"",github:"https://github.com/aktaruzzaman6t-cpu/raktobondhon-bangladesh"},
    {title:"AnyOrder BD",description:"An e-commerce project focused on a smooth online shopping experience.",demo:"https://anyorderbd.vercel.app",github:"https://github.com/aktaruzzaman6t-cpu/AnyOrderBD"}
  ], email:"", whatsapp:"", messages:[]
};
let data;
try { data = JSON.parse(localStorage.getItem("aktPortfolioData")) || structuredClone(defaultData); } catch { data = structuredClone(defaultData); }
const save=()=>localStorage.setItem("aktPortfolioData",JSON.stringify(data));
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function render(){
 document.getElementById("heroName").innerHTML=esc(data.name).replace(/\s+/g,"<br>");
 document.getElementById("heroRole").innerHTML=esc(data.role)+" <span>—</span>";
 document.getElementById("heroBio").textContent=data.bio;document.getElementById("aboutText").textContent=data.about;document.getElementById("education").textContent=data.education;
 const wa=document.getElementById("whatsappLink"), em=document.getElementById("emailLink");
 if(data.whatsapp){let digits=String(data.whatsapp).replace(/\\D/g,"");if(digits.startsWith("0"))digits="88"+digits;wa.href="https://wa.me/"+digits;}else{wa.href="#contact";}
 if(data.email){em.href="mailto:"+data.email;}else{em.href="#contact";}
 document.getElementById("skillsGrid").innerHTML=data.skills.map((s,i)=>`<div class="skill-card"><span>0${i+1} / SKILL</span><h3>${esc(s)}</h3></div>`).join("");
 document.getElementById("projectsGrid").innerHTML=data.projects.map(p=>`<article class="project-card"><div class="project-art">PROJECT</div><div class="project-info"><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p><div class="project-links">${p.demo?`<a href="${esc(p.demo)}" target="_blank" rel="noopener">LIVE DEMO ↗</a>`:""}${p.github?`<a href="${esc(p.github)}" target="_blank" rel="noopener">GITHUB ↗</a>`:""}</div></div></article>`).join("")||"<p class='muted'>Projects will appear here soon.</p>";
 renderAdminLists();
}
function renderAdminLists(){
 document.getElementById("adminSkillsList").innerHTML=data.skills.map((s,i)=>`<div class="admin-item"><span>${esc(s)}</span><button data-remove-skill="${i}">Remove</button></div>`).join("");
 document.getElementById("adminProjectsList").innerHTML=data.projects.map((p,i)=>`<div class="admin-item"><span>${esc(p.title)}</span><button data-remove-project="${i}">Delete</button></div>`).join("");
 document.getElementById("messagesList").innerHTML=data.messages.length?data.messages.map(m=>`<div class="admin-item"><span><b>${esc(m.name)}</b> · ${esc(m.email)}<br>${esc(m.message)}</span><button data-remove-message="${m.id}">Delete</button></div>`).join(""):"<p class='muted'>No messages yet.</p>";
}
document.getElementById("contactForm").addEventListener("submit",e=>{e.preventDefault();const f=new FormData(e.target);const note=document.getElementById("formNote");if(!data.whatsapp){note.textContent="WhatsApp number is not configured yet. Add it in Admin → Profile.";return;}let digits=String(data.whatsapp).replace(/\\D/g,"");if(digits.startsWith("0"))digits="88"+digits;const message=`Portfolio message\\nName: ${f.get("name")}\\nEmail: ${f.get("email")}\\nMessage: ${f.get("message")}`;window.open("https://wa.me/"+digits+"?text="+encodeURIComponent(message),"_blank","noopener");note.textContent="WhatsApp opened with your message ready to send.";});
const overlay=document.getElementById("adminOverlay");
document.getElementById("adminLaunch").onclick=()=>{overlay.classList.add("open");overlay.setAttribute("aria-hidden","false");document.getElementById("editName").value=data.name;document.getElementById("editRole").value=data.role;document.getElementById("editBio").value=data.bio;document.getElementById("editAbout").value=data.about;document.getElementById("editEducation").value=data.education;document.getElementById("editEmail").value=data.email||"";document.getElementById("editWhatsapp").value=data.whatsapp||"";};
document.getElementById("closeAdmin").onclick=()=>{overlay.classList.remove("open");overlay.setAttribute("aria-hidden","true");};
overlay.addEventListener("click",e=>{if(e.target===overlay)document.getElementById("closeAdmin").click();});
document.querySelectorAll(".admin-tabs button").forEach(b=>b.onclick=()=>{document.querySelectorAll(".admin-tabs button").forEach(x=>x.classList.remove("active"));b.classList.add("active");document.querySelectorAll(".admin-view").forEach(v=>v.classList.add("hidden"));document.getElementById(b.dataset.tab).classList.remove("hidden");});
document.getElementById("saveProfile").onclick=()=>{data.name=document.getElementById("editName").value.trim()||data.name;data.role=document.getElementById("editRole").value.trim()||data.role;data.bio=document.getElementById("editBio").value;data.about=document.getElementById("editAbout").value;data.education=document.getElementById("editEducation").value;data.email=document.getElementById("editEmail").value.trim();data.whatsapp=document.getElementById("editWhatsapp").value.trim();save();render();alert("Profile saved on this device.");};
document.getElementById("addSkill").onclick=()=>{const v=document.getElementById("newSkill").value.trim();if(v){data.skills.push(v);document.getElementById("newSkill").value="";save();render();}};
document.getElementById("addProject").onclick=()=>{const title=document.getElementById("projectTitle").value.trim();if(!title){alert("Enter a project title.");return;}data.projects.push({title,description:document.getElementById("projectDescription").value,demo:document.getElementById("projectDemo").value,github:document.getElementById("projectGithub").value});["projectTitle","projectDescription","projectDemo","projectGithub"].forEach(id=>document.getElementById(id).value="");save();render();};
document.getElementById("adminOverlay").addEventListener("click",e=>{const t=e.target;if(t.dataset.removeSkill!==undefined){data.skills.splice(+t.dataset.removeSkill,1);save();render();}if(t.dataset.removeProject!==undefined){data.projects.splice(+t.dataset.removeProject,1);save();render();}if(t.dataset.removeMessage){data.messages=data.messages.filter(m=>String(m.id)!==t.dataset.removeMessage);save();render();}});
document.getElementById("menuToggle").onclick=()=>document.getElementById("mainNav").classList.toggle("open");
document.querySelectorAll("#mainNav a").forEach(a=>a.onclick=()=>document.getElementById("mainNav").classList.remove("open"));
render();