"use strict";

const WA = "919527840966";

/* Free material is shared on WhatsApp. Paid material comes from the server (/api/courses). */
const FREE_ITEMS = [
  { id: "free-physics", title: "Physics formula sheet", description: "Every key Physics formula, chapter by chapter.", go: "formulas:physics" },
  { id: "free-chem", title: "Chemistry formula sheet", description: "Key Chemistry formulas and constants for quick revision.", go: "formulas:chemistry" },
  { id: "free-maths", title: "Maths formula sheet", description: "Algebra, trigonometry, calculus and probability formulas.", go: "formulas:maths" },
  { id: "free-qbank", title: "Question bank (free sample)", description: "Chapter-wise practice questions with instant solutions.", go: "qbank:physics" }
];

let isSignUp = false;
let currentUser = null; // { email, enrolledCourseIds } - always comes from the server
let paidCourses = [];
let activeFilter = "all";

const $ = (id) => document.getElementById(id);
const grid = $("grid");
const authModal = $("auth-modal");
const authForm = $("auth-form");
const authError = $("auth-error");
const authSubmit = $("auth-submit");
const passwordInput = $("password");
const statusBanner = $("status-banner");
const lessonViewer = $("lesson-viewer");

function waLink(text) {
  return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);
}

/* ---------- api helper ---------- */
// The session is an HttpOnly cookie that scripts cannot read. The custom header is required
// by the server on every state-changing request (CSRF protection).
async function api(path, { method = "GET", body } = {}) {
  const headers = { "X-Requested-With": "learnstack" };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const res = await fetch(path, {
    method,
    credentials: "same-origin",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non-JSON response */
  }
  return { ok: res.ok, status: res.status, data };
}

/* ---------- banner / modal ---------- */
function showBanner(message) {
  statusBanner.textContent = message;
  statusBanner.classList.remove("hidden");
  statusBanner.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function clearBanner() {
  statusBanner.textContent = "";
  statusBanner.classList.add("hidden");
}

function openModal() {
  authError.textContent = "";
  authModal.classList.remove("hidden");
  $("email").focus();
}

function closeModal() {
  authModal.classList.add("hidden");
  authForm.reset();
  authError.textContent = "";
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !authModal.classList.contains("hidden")) closeModal();
});

function setSignUpMode(on) {
  isSignUp = on;
  $("auth-title").textContent = on ? "Create Account" : "Sign In";
  $("auth-switch-label").textContent = on ? "Already have an account?" : "Don't have an account?";
  $("toggle-auth-mode").textContent = on ? "Sign In" : "Sign Up";
  passwordInput.setAttribute("autocomplete", on ? "new-password" : "current-password");
  passwordInput.placeholder = on ? "Password (8-128 characters)" : "Password";
  // The minimum length is only enforced when creating an account, so older accounts can still sign in.
  if (on) passwordInput.setAttribute("minlength", "8");
  else passwordInput.removeAttribute("minlength");
  authError.textContent = "";
}

/* ---------- session ---------- */
async function loadSession() {
  try {
    const { ok, data } = await api("/api/me");
    currentUser = ok && data ? { email: data.email, enrolledCourseIds: data.enrolledCourseIds || [] } : null;
  } catch {
    currentUser = null;
  }
}

function renderNavbar() {
  const container = $("auth-controls");
  if (!currentUser) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-alt btn-sm";
    btn.textContent = "Sign in";
    btn.addEventListener("click", () => {
      setSignUpMode(false);
      openModal();
    });
    container.replaceChildren(btn);
    return;
  }

  const who = document.createElement("span");
  who.className = "nav-email";
  who.textContent = currentUser.email;

  const out = document.createElement("button");
  out.type = "button";
  out.className = "btn btn-ghost btn-sm";
  out.textContent = "Sign out";
  out.addEventListener("click", logout);

  container.replaceChildren(who, out);
}

function handleExpiredSession(message = "Your session expired. Please sign in again.") {
  currentUser = null;
  lessonViewer.classList.add("hidden");
  renderNavbar();
  drawMaterial();
  showBanner(message);
  openModal();
}

async function logout() {
  try {
    await api("/api/logout", { method: "POST", body: {} });
  } catch {
    /* clear local state even if the network fails */
  }
  currentUser = null;
  lessonViewer.classList.add("hidden");
  clearBanner();
  renderNavbar();
  drawMaterial();
}

$("toggle-auth-mode").addEventListener("click", (e) => {
  e.preventDefault();
  setSignUpMode(!isSignUp);
});
$("close-auth-btn").addEventListener("click", closeModal);

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authError.textContent = "";

  const email = $("email").value.trim().toLowerCase();
  const password = passwordInput.value;

  authSubmit.disabled = true;
  try {
    const { ok, status, data } = await api(isSignUp ? "/api/signup" : "/api/login", {
      method: "POST",
      body: { email, password }
    });

    if (!ok) {
      authError.textContent =
        (data && data.error) || (status === 429 ? "Too many attempts. Try again later." : "Authentication failed");
      return;
    }

    currentUser = { email: data.email, enrolledCourseIds: data.enrolledCourseIds || [] };
    closeModal();
    clearBanner();
    renderNavbar();
    drawMaterial();
  } catch {
    authError.textContent = "Network error. Check if the server is running.";
  } finally {
    authSubmit.disabled = false;
  }
});

/* ---------- study material ---------- */
async function loadCourses() {
  try {
    const { ok, data } = await api("/api/courses");
    if (!ok || !Array.isArray(data)) {
      showBanner((data && data.error) || "Could not load premium material right now.");
      return;
    }
    paidCourses = data;
  } catch {
    showBanner("Could not reach the server. Start it with: npm start");
  }
  drawMaterial();
}

function makeCard(kind, title, description) {
  const card = document.createElement("div");
  card.className = "item";
  const tag = document.createElement("span");
  tag.className = "tag " + kind;
  tag.textContent = kind === "free" ? "Free" : "Paid";
  const h = document.createElement("h3");
  h.textContent = title;
  const p = document.createElement("p");
  p.textContent = description;
  card.append(tag, h, p);
  return card;
}

function drawMaterial() {
  const enrolled = currentUser ? currentUser.enrolledCourseIds : [];
  grid.replaceChildren();

  if (activeFilter !== "paid") {
    for (const item of FREE_ITEMS) {
      const card = makeCard("free", item.title, item.description);
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn-alt";
      b.dataset.action = "go";
      b.dataset.go = item.go;
      b.textContent = "Open free";
      card.appendChild(b);
      grid.appendChild(card);
    }
  }

  if (activeFilter !== "free") {
    for (const course of paidCourses) {
      const owned = enrolled.includes(course.id);
      const card = makeCard("paid", course.title, course.description);

      const price = document.createElement("div");
      price.className = "price";
      price.textContent = owned ? "Purchased" : "₹" + Number(course.price);

      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.courseId = course.id;
      btn.dataset.action = owned ? "learn" : "buy";
      btn.className = "btn " + (owned ? "btn-alt" : "btn-main");
      btn.textContent = owned ? "Open material" : "Buy now";

      card.append(price, btn);
      grid.appendChild(card);
    }
  }
}

const filterTabs = document.querySelectorAll('[aria-label="Filter material"] .tab');
filterTabs.forEach((b) => {
  b.addEventListener("click", () => {
    filterTabs.forEach((x) => x.setAttribute("aria-pressed", "false"));
    b.setAttribute("aria-pressed", "true");
    activeFilter = b.dataset.f;
    drawMaterial();
  });
});

grid.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn || btn.disabled) return;

  const { action, courseId } = btn.dataset;
  if (action === "go") {
    if (window.MHT) window.MHT.open(btn.dataset.go);
    return;
  }
  btn.disabled = true; // stops double-clicks from creating duplicate orders
  try {
    if (action === "buy") await buyCourse(courseId);
    else if (action === "learn") await openCourse(courseId);
  } finally {
    btn.disabled = false;
  }
});

/* ---------- payments ---------- */
function loadRazorpay() {
  return new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the payment window"));
    document.head.appendChild(s);
  });
}

// Resolves { paymentId, signature } on success, or null if the user closed the window.
function payWithRazorpay(order) {
  return new Promise((resolve) => {
    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: Number(order.amount) * 100,
      currency: order.currency,
      order_id: order.gatewayOrderId,
      name: "MHTCET Unlocked",
      description: order.courseTitle,
      handler: (r) => resolve({ paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }),
      modal: { ondismiss: () => resolve(null) }
    });
    rzp.open();
  });
}

async function buyCourse(courseId) {
  if (!currentUser) {
    setSignUpMode(false);
    openModal();
    return;
  }

  try {
    const checkout = await api("/api/checkout", { method: "POST", body: { courseId } });
    if (checkout.status === 401) return handleExpiredSession();
    if (!checkout.ok) {
      showBanner((checkout.data && checkout.data.error) || "Could not start checkout.");
      return;
    }

    const order = checkout.data;
    let confirmBody;

    if (order.mode === "razorpay") {
      await loadRazorpay();
      const result = await payWithRazorpay(order);
      if (!result) return; // closed without paying
      confirmBody = { orderId: order.orderId, paymentId: result.paymentId, signature: result.signature };
    } else {
      const confirmed = window.confirm(
        `[DEMO] This is a simulated payment of ₹${order.amount} for "${order.courseTitle}". No real money is charged. Continue?`
      );
      if (!confirmed) return;
      confirmBody = { orderId: order.orderId };
    }

    const verify = await api("/api/confirm-payment", { method: "POST", body: confirmBody });
    if (verify.status === 401) return handleExpiredSession();
    if (!verify.ok) {
      showBanner((verify.data && verify.data.error) || "Payment verification failed.");
      return;
    }

    currentUser = { ...currentUser, enrolledCourseIds: verify.data.enrolledCourseIds };
    drawMaterial();
    showBanner(`You now have "${order.courseTitle}". Tap "Open material" to access it.`);
  } catch (err) {
    showBanner(err && err.message ? err.message : "Network error during checkout.");
  }
}

async function openCourse(courseId) {
  if (!currentUser) {
    openModal();
    return;
  }

  try {
    const { ok, status, data } = await api(`/api/courses/${encodeURIComponent(courseId)}/lesson`);
    if (status === 401) return handleExpiredSession();
    if (!ok) {
      showBanner((data && data.error) || "Unable to open this material.");
      return;
    }

    clearBanner();
    $("lesson-title").textContent = data.title;
    $("lesson-content").textContent = data.content;
    lessonViewer.classList.remove("hidden");
    lessonViewer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    lessonViewer.focus();
  } catch {
    showBanner("Network error while opening the material.");
  }
}

/* ---------- MHTCET Unlocked page behaviour ---------- */
$("lockbtn").addEventListener("click", function () {
  $("lockcard").classList.add("open");
  this.setAttribute("aria-expanded", "true");
});

$("guideLink").addEventListener("click", () => {
  $("t").value = "College guidance";
  if (!$("m").value) $("m").value = "My percentile is ___ and my category is ___.";
});

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text =
    "Hi, I’m " + $("n").value + ". Topic: " + $("t").value + ". " + $("m").value;
  window.open(waLink(text), "_blank", "noopener");
});

// [college, area, GOPENS closing percentile used for matching, text shown]
const COL = [
  ["Datta Meghe College of Engineering (DMCE)", "Airoli", 93.2, "93.2"],
  ["Smt. Indira Gandhi College of Engineering (SIGCE)", "Ghansoli", 88.8, "88.8"],
  ["Lokmanya Tilak College of Engineering (LTCE)", "Koparkhairane", 93.1, "93.1"],
  ["Fr. C. Rodrigues Institute of Technology (FCRIT)", "Vashi", 97.5, "96.9 to 97.5"],
  ["SIES Graduate School of Technology (SIES GST)", "Nerul", 97.8, "96.9 to 97.8"],
  ["Terna Engineering College", "Nerul", 93.1, "93.1"],
  ["Bharati Vidyapeeth College of Engineering (BVCOE)", "CBD Belapur", 93.8, "93.8"],
  ["Saraswati College of Engineering", "Kharghar", 88.8, "88.8"],
  ["A. C. Patil College of Engineering", "Kharghar", 88.8, "88.8"],
  ["MGM's College of Engineering and Technology", "Kamothe", 86.6, "86.6"],
  ["Pillai College of Engineering (PCE)", "New Panvel", 95.0, "93.5 to 95.0"],
  ["Anjuman-I-Islam's Kalsekar Technical Campus (AIKTC)", "New Panvel", 79.0, "79.0"],
  ["Chhatrapati Shivaji Maharaj Institute of Technology (CSMIT)", "Panvel", 77.9, "77.9"]
];

$("pf").addEventListener("submit", (e) => {
  e.preventDefault();
  const p = parseFloat($("pp").value);
  const out = $("pout");
  out.replaceChildren();
  if (Number.isNaN(p) || p < 0 || p > 100) {
    out.textContent = "Enter a percentile between 0 and 100.";
    return;
  }

  const area = $("pa").value;
  const rows = COL.filter((c) => area === "all" || c[1] === area)
    .map((c) => {
      const d = p - c[2];
      const s =
        d >= 0.3 ? ["Good chance", "free"] : d >= -0.5 ? ["Borderline", "paid"] : d >= -2 ? ["Ambitious", "reach"] : null;
      return { c, d, s };
    })
    .filter((r) => r.s && r.d <= 3);

  if (!rows.length) {
    out.textContent =
      "No close matches in our current list. Message us on WhatsApp and we will suggest options for your score.";
    return;
  }

  for (const r of rows) {
    const card = document.createElement("div");
    card.className = "item res";
    const tag = document.createElement("span");
    tag.className = "tag " + r.s[1];
    tag.textContent = r.s[0];
    const h = document.createElement("h3");
    h.textContent = r.c[0] + ", " + r.c[1];
    const q = document.createElement("p");
    q.className = "cut";
    q.textContent = "Typical closing percentile (GOPENS): " + r.c[3];
    card.append(tag, h, q);
    out.appendChild(card);
  }
});

/* ---------- boot ---------- */
async function loadConfig() {
  try {
    const { ok, data } = await api("/api/config");
    if (ok && data && data.demo) $("demo-bar").classList.remove("hidden");
  } catch {
    /* banner is optional */
  }
}

(async function init() {
  loadConfig();
  await loadSession();
  renderNavbar();
  await loadCourses();
})();
