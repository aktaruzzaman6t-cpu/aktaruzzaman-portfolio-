import { firebaseConfig } from "./firebase-config.js";

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  deleteDoc,
  serverTimestamp,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const ADMIN_UID = "TxMZpCv1ebhBVRlmibGR1eBIIum2";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const defaultData = {
  name: "Md Aktaruzzaman",
  role: "Computer Engineering Student · Web Developer",
  bio: "I build modern, responsive and user-friendly digital experiences, turning ideas into useful websites.",
  about: "I'm studying Computer Engineering at Dinajpur Polytechnic Institute, Bangladesh. I am interested in web development and enjoy learning technologies while building practical digital projects.",
  education: "Dinajpur Polytechnic Institute",
  email: "",
  whatsapp: ""
};

let data = { ...defaultData };
let skills = [];
let projects = [];
let messages = [];

const $ = id => document.getElementById(id);

const esc = value =>
  String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);

function safeUrl(value) {
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function whatsappNumber(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "88" + digits;
  return digits;
}

function setNote(id, message) {
  $(id).textContent = message;
}

function render() {
  $("heroName").innerHTML = esc(data.name).replace(/\s+/g, "<br>");
  $("heroRole").textContent = data.role;
  $("heroBio").textContent = data.bio;
  $("aboutText").textContent = data.about;
  $("education").textContent = data.education;

  const wa = whatsappNumber(data.whatsapp);
  $("whatsappLink").href = wa ? `https://wa.me/${wa}` : "#contact";
  $("emailLink").href = data.email ? `mailto:${encodeURIComponent(data.email)}` : "#contact";

  $("skillsGrid").innerHTML = skills.map((item, index) => `
    <div class="skill-card">
      <span>${String(index + 1).padStart(2, "0")} / SKILL</span>
      <h3>${esc(item.name)}</h3>
    </div>
  `).join("");

  $("projectsGrid").innerHTML = projects.map(item => {
    const demo = safeUrl(item.demo);
    const github = safeUrl(item.github);

    return `
      <article class="project-card">
        <div class="project-art">PROJECT</div>
        <div class="project-info">
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.description)}</p>
          <div class="project-links">
            ${demo ? `<a href="${esc(demo)}" target="_blank" rel="noopener">LIVE DEMO ↗</a>` : ""}
            ${github ? `<a href="${esc(github)}" target="_blank" rel="noopener">GITHUB ↗</a>` : ""}
          </div>
        </div>
      </article>
    `;
  }).join("") || "<p class='muted'>Projects will appear here soon.</p>";

  renderAdminLists();
}

function renderAdminLists() {
  $("adminSkillsList").innerHTML = skills.map(item => `
    <div class="admin-item">
      <span>${esc(item.name)}</span>
      <button type="button" data-remove-skill="${esc(item.id)}">Remove</button>
    </div>
  `).join("");

  $("adminProjectsList").innerHTML = projects.map(item => `
    <div class="admin-item">
      <span>${esc(item.title)}</span>
      <button type="button" data-remove-project="${esc(item.id)}">Delete</button>
    </div>
  `).join("");

  $("messagesList").innerHTML = messages.length
    ? messages.map(item => `
      <div class="admin-item message-item">
        <span>
          <b>${esc(item.name)}</b> · ${esc(item.email)}
          <br>${esc(item.message)}
        </span>
        <button type="button" data-remove-message="${esc(item.id)}">Delete</button>
      </div>
    `).join("")
    : "<p class='muted'>No messages yet.</p>";
}

async function loadPublicData() {
  try {
    const profileSnap = await getDoc(doc(db, "profile", "main"));
    if (profileSnap.exists()) {
      data = { ...defaultData, ...profileSnap.data() };
    }

    const [skillSnap, projectSnap] = await Promise.all([
      getDocs(collection(db, "skills")),
      getDocs(collection(db, "projects"))
    ]);

    skills = skillSnap.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    projects = projectSnap.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    render();
  } catch (error) {
    console.error(error);
    setNote("formNote", "Unable to load portfolio data. Please try again later.");
  }
}

async function seedInitialData() {
  const [profileSnap, skillSnap, projectSnap] = await Promise.all([
    getDoc(doc(db, "profile", "main")),
    getDocs(collection(db, "skills")),
    getDocs(collection(db, "projects"))
  ]);

  if (!profileSnap.exists()) {
    await setDoc(doc(db, "profile", "main"), defaultData);
  }

  if (skillSnap.empty) {
    const initialSkills = ["HTML", "CSS", "JavaScript", "Python", "Node.js", "SQL"];
    for (const name of initialSkills) {
      await addDoc(collection(db, "skills"), { name });
    }
  }

  if (projectSnap.empty) {
    const initialProjects = [
      {
        title: "Raktobondhon Bangladesh",
        description: "A platform concept to connect blood donors with people who need blood.",
        demo: "",
        github: "https://github.com/aktaruzzaman6t-cpu/raktobondhon-bangladesh"
      },
      {
        title: "AnyOrder BD",
        description: "An e-commerce project focused on a smooth online shopping experience.",
        demo: "https://anyorderbd.vercel.app",
        github: "https://github.com/aktaruzzaman6t-cpu/AnyOrderBD"
      }
    ];

    for (const project of initialProjects) {
      await addDoc(collection(db, "projects"), project);
    }
  }
}

function openDashboard() {
  $("loginSection").classList.add("hidden");
  $("dashboardSection").classList.remove("hidden");
}

function showLogin() {
  $("dashboardSection").classList.add("hidden");
  $("loginSection").classList.remove("hidden");
}

async function refreshAdminData() {
  const profileSnap = await getDoc(doc(db, "profile", "main"));
  data = profileSnap.exists()
    ? { ...defaultData, ...profileSnap.data() }
    : { ...defaultData };

  const [skillSnap, projectSnap, messageSnap] = await Promise.all([
    getDocs(collection(db, "skills")),
    getDocs(collection(db, "projects")),
    getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc")))
  ]);

  skills = skillSnap.docs.map(item => ({ id: item.id, ...item.data() }));
  projects = projectSnap.docs.map(item => ({ id: item.id, ...item.data() }));
  messages = messageSnap.docs.map(item => ({ id: item.id, ...item.data() }));

  $("editName").value = data.name;
  $("editRole").value = data.role;
  $("editBio").value = data.bio;
  $("editAbout").value = data.about;
  $("editEducation").value = data.education;
  $("editEmail").value = data.email || "";
  $("editWhatsapp").value = data.whatsapp || "";

  render();
}

$("contactForm").addEventListener("submit", async event => {
  event.preventDefault();

  const form = event.currentTarget;
  const button = $("sendMessageBtn");
  const formData = new FormData(form);

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !message) return;

  button.disabled = true;
  button.textContent = "Sending...";

  try {
    await addDoc(collection(db, "messages"), {
      name,
      email,
      message,
      createdAt: serverTimestamp()
    });

    setNote("formNote", "Message sent successfully. Thank you!");
    form.reset();

    const wa = whatsappNumber(data.whatsapp);
    if (wa) {
      const text = `Portfolio message\nName: ${name}\nEmail: ${email}\nMessage: ${message}`;
      window.open(
        `https://wa.me/${wa}?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
  } catch (error) {
    console.error(error);
    setNote("formNote", "Message could not be sent. Please try again.");
  } finally {
    button.disabled = false;
    button.textContent = "Send Message ↗";
  }
});

$("adminLaunch").addEventListener("click", () => {
  $("adminOverlay").classList.add("open");
  $("adminOverlay").setAttribute("aria-hidden", "false");

  if (auth.currentUser?.uid === ADMIN_UID) {
    openDashboard();
    refreshAdminData().catch(console.error);
  } else {
    showLogin();
  }
});

function closeAdmin() {
  $("adminOverlay").classList.remove("open");
  $("adminOverlay").setAttribute("aria-hidden", "true");
}

$("closeAdmin").addEventListener("click", closeAdmin);

$("adminOverlay").addEventListener("click", event => {
  if (event.target === $("adminOverlay")) closeAdmin();
});

$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();

  const email = $("loginEmail").value.trim();
  const password = $("loginPassword").value;
  const button = $("loginBtn");

  button.disabled = true;
  button.textContent = "Signing in...";
  setNote("loginNote", "");

  try {
    const result = await signInWithEmailAndPassword(auth, email, password);

    if (result.user.uid !== ADMIN_UID) {
      await signOut(auth);
      throw new Error("This account is not authorized as administrator.");
    }

    $("loginPassword").value = "";
    openDashboard();
    await seedInitialData();
    await refreshAdminData();
  } catch (error) {
    console.error(error);
    setNote("loginNote", "Login failed. Check your credentials and admin authorization.");
  } finally {
    button.disabled = false;
    button.textContent = "Secure Login";
  }
});

$("logoutBtn").addEventListener("click", async () => {
  await signOut(auth);
  showLogin();
});

onAuthStateChanged(auth, async user => {
  if (!user) {
    showLogin();
    return;
  }

  if (user.uid !== ADMIN_UID) {
    await signOut(auth);
    showLogin();
    return;
  }

  if ($("adminOverlay").classList.contains("open")) {
    openDashboard();
    try {
      await refreshAdminData();
    } catch (error) {
      console.error(error);
    }
  }
});

document.querySelectorAll(".admin-tabs button").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".admin-tabs button").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    document.querySelectorAll("#dashboardSection .admin-view").forEach(view => {
      view.classList.add("hidden");
    });

    $(button.dataset.tab).classList.remove("hidden");
  });
});

$("saveProfile").addEventListener("click", async () => {
  try {
    const updated = {
      name: $("editName").value.trim(),
      role: $("editRole").value.trim(),
      bio: $("editBio").value.trim(),
      about: $("editAbout").value.trim(),
      education: $("editEducation").value.trim(),
      email: $("editEmail").value.trim(),
      whatsapp: $("editWhatsapp").value.trim()
    };

    if (!updated.name || !updated.role) {
      setNote("profileNote", "Name and role are required.");
      return;
    }

    await setDoc(doc(db, "profile", "main"), updated);
    data = { ...defaultData, ...updated };
    render();
    setNote("profileNote", "Profile saved successfully.");
  } catch (error) {
    console.error(error);
    setNote("profileNote", "Could not save profile.");
  }
});

$("addSkill").addEventListener("click", async () => {
  const name = $("newSkill").value.trim();
  if (!name) return;

  try {
    await addDoc(collection(db, "skills"), { name });
    $("newSkill").value = "";
    await refreshAdminData();
  } catch (error) {
    console.error(error);
    alert("Could not add skill.");
  }
});

$("addProject").addEventListener("click", async () => {
  const title = $("projectTitle").value.trim();
  const description = $("projectDescription").value.trim();
  const demo = $("projectDemo").value.trim();
  const github = $("projectGithub").value.trim();

  if (!title) {
    alert("Enter a project title.");
    return;
  }

  if ((demo && !safeUrl(demo)) || (github && !safeUrl(github))) {
    alert("Please enter valid HTTP or HTTPS URLs.");
    return;
  }

  try {
    await addDoc(collection(db, "projects"), {
      title,
      description,
      demo,
      github
    });

    ["projectTitle", "projectDescription", "projectDemo", "projectGithub"]
      .forEach(id => $(id).value = "");

    await refreshAdminData();
  } catch (error) {
    console.error(error);
    alert("Could not add project.");
  }
});

$("adminOverlay").addEventListener("click", async event => {
  const target = event.target;

  try {
    if (target.dataset.removeSkill) {
      await deleteDoc(doc(db, "skills", target.dataset.removeSkill));
      await refreshAdminData();
    }

    if (target.dataset.removeProject) {
      await deleteDoc(doc(db, "projects", target.dataset.removeProject));
      await refreshAdminData();
    }

    if (target.dataset.removeMessage) {
      await deleteDoc(doc(db, "messages", target.dataset.removeMessage));
      await refreshAdminData();
    }
  } catch (error) {
    console.error(error);
    alert("The requested change could not be completed.");
  }
});

$("menuToggle").addEventListener("click", () => {
  $("mainNav").classList.toggle("open");
});

document.querySelectorAll("#mainNav a").forEach(link => {
  link.addEventListener("click", () => {
    $("mainNav").classList.remove("open");
  });
});

loadPublicData();
