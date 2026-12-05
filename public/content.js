"use strict";

/* Free study content. Edit this file to add or correct formulas and questions.
   FORMULAS[subject] = [{ ch: chapter name, f: [[label, formula], ...] }]
   QUESTIONS[subject] = [{ ch, q, o: [4 options], a: index of correct option, s: short solution }] */

const FORMULAS = {
  physics: [
    { ch: "Kinematics", f: [
      ["First equation of motion", "v = u + at"],
      ["Second equation of motion", "s = ut + ½at²"],
      ["Third equation of motion", "v² = u² + 2as"],
      ["Projectile: range", "R = u² sin2θ / g"],
      ["Projectile: maximum height", "H = u² sin²θ / 2g"],
      ["Projectile: time of flight", "T = 2u sinθ / g"]
    ]},
    { ch: "Laws of Motion, Work and Energy", f: [
      ["Newton's second law", "F = ma"],
      ["Impulse", "J = FΔt = Δp"],
      ["Work done", "W = Fd cosθ"],
      ["Kinetic energy", "KE = ½mv²"],
      ["Potential energy", "PE = mgh"],
      ["Power", "P = W/t = Fv"]
    ]},
    { ch: "Circular Motion", f: [
      ["Angular speed", "ω = 2π/T = 2πf"],
      ["Centripetal acceleration", "a = v²/r = ω²r"],
      ["Centripetal force", "F = mv²/r"],
      ["Banking of road (no friction)", "tanθ = v²/(rg)"]
    ]},
    { ch: "Gravitation", f: [
      ["Law of gravitation", "F = Gm₁m₂ / r²"],
      ["Acceleration due to gravity", "g = GM/R²"],
      ["Escape velocity", "v(esc) = √(2gR) = √(2GM/R)"],
      ["Orbital velocity", "v(orb) = √(GM/R)"],
      ["Kepler's third law", "T² ∝ r³"]
    ]},
    { ch: "Oscillations (SHM)", f: [
      ["Spring-mass time period", "T = 2π√(m/k)"],
      ["Simple pendulum", "T = 2π√(l/g)"],
      ["Acceleration in SHM", "a = −ω²x"],
      ["Velocity in SHM", "v = ω√(A² − x²)"],
      ["Total energy", "E = ½kA² = ½mω²A²"]
    ]},
    { ch: "Thermodynamics", f: [
      ["First law", "ΔQ = ΔU + W"],
      ["Work done by gas", "W = PΔV"],
      ["Adiabatic process", "PV^γ = constant"],
      ["Carnot engine efficiency", "η = 1 − T₂/T₁"],
      ["Ideal gas equation", "PV = nRT"]
    ]},
    { ch: "Electrostatics", f: [
      ["Coulomb's law", "F = kq₁q₂ / r²   (k = 9×10⁹ N·m²/C²)"],
      ["Electric field of a point charge", "E = kq / r²"],
      ["Electric potential", "V = kq / r"],
      ["Capacitance", "C = Q/V"],
      ["Parallel-plate capacitor", "C = ε₀A / d"],
      ["Energy stored in a capacitor", "U = ½CV²"]
    ]},
    { ch: "Current Electricity", f: [
      ["Ohm's law", "V = IR"],
      ["Resistance of a wire", "R = ρl / A"],
      ["Resistors in series", "R = R₁ + R₂"],
      ["Resistors in parallel", "1/R = 1/R₁ + 1/R₂"],
      ["Electrical power", "P = VI = I²R = V²/R"]
    ]},
    { ch: "Magnetism", f: [
      ["Force on a moving charge", "F = qvB sinθ"],
      ["Force on a current-carrying wire", "F = BIl sinθ"],
      ["Field near a long straight wire", "B = μ₀I / 2πr"],
      ["Field at the centre of a circular loop", "B = μ₀I / 2r"],
      ["Field inside a solenoid", "B = μ₀nI"]
    ]},
    { ch: "Electromagnetic Induction", f: [
      ["Faraday's law", "ε = −dΦ/dt"],
      ["Magnetic flux", "Φ = BA cosθ"],
      ["Motional emf", "ε = Blv"]
    ]},
    { ch: "Optics", f: [
      ["Mirror formula", "1/v + 1/u = 1/f"],
      ["Lens formula", "1/v − 1/u = 1/f"],
      ["Snell's law", "n₁ sinθ₁ = n₂ sinθ₂"],
      ["Lens maker's formula", "1/f = (n − 1)(1/R₁ − 1/R₂)"],
      ["Young's double slit: fringe width", "β = λD / d"]
    ]},
    { ch: "Modern Physics", f: [
      ["Photon energy", "E = hν"],
      ["Photoelectric equation", "hν = φ + KE(max)"],
      ["de Broglie wavelength", "λ = h/p = h/(mv)"],
      ["Hydrogen energy levels", "Eₙ = −13.6 / n² eV"],
      ["Radioactive decay", "N = N₀ e^(−λt)"],
      ["Half-life", "T½ = 0.693 / λ"],
      ["Mass-energy relation", "E = mc²"]
    ]}
  ],

  chemistry: [
    { ch: "Mole Concept and Solutions", f: [
      ["Moles from mass", "n = m / M"],
      ["Number of particles", "N = n × 6.022×10²³"],
      ["Molarity", "M = moles of solute / litres of solution"],
      ["Molality", "m = moles of solute / kg of solvent"],
      ["Mole fraction", "x(A) = n(A) / (n(A) + n(B))"],
      ["Raoult's law", "p(A) = x(A) · p°(A)"],
      ["Elevation of boiling point", "ΔTb = Kb · m"],
      ["Depression of freezing point", "ΔTf = Kf · m"],
      ["Osmotic pressure", "π = CRT"]
    ]},
    { ch: "States of Matter (Gases)", f: [
      ["Ideal gas equation", "PV = nRT"],
      ["Boyle's law", "P₁V₁ = P₂V₂   (constant T)"],
      ["Charles's law", "V₁/T₁ = V₂/T₂   (constant P)"],
      ["Graham's law of diffusion", "r₁/r₂ = √(M₂/M₁)"],
      ["Gas constant", "R = 8.314 J/(mol·K) = 0.0821 L·atm/(mol·K)"]
    ]},
    { ch: "Chemical Thermodynamics", f: [
      ["First law", "ΔU = q + w"],
      ["Enthalpy and internal energy", "ΔH = ΔU + ΔnRT"],
      ["Gibbs energy", "ΔG = ΔH − TΔS"],
      ["Gibbs energy and equilibrium constant", "ΔG° = −2.303 RT log K"]
    ]},
    { ch: "Equilibrium and Ionic Equilibrium", f: [
      ["Kp and Kc", "Kp = Kc (RT)^Δn"],
      ["pH", "pH = −log[H⁺]"],
      ["pH and pOH (at 25°C)", "pH + pOH = 14"],
      ["Ionic product of water", "Kw = [H⁺][OH⁻] = 10⁻¹⁴"],
      ["Buffer (Henderson equation)", "pH = pKa + log([salt]/[acid])"]
    ]},
    { ch: "Electrochemistry", f: [
      ["Standard cell potential", "E°cell = E°cathode − E°anode"],
      ["Nernst equation (25°C)", "E = E° − (0.0592/n) log Q"],
      ["Gibbs energy and EMF", "ΔG° = −nFE°"],
      ["Faraday's first law", "m = ZIt"],
      ["Faraday constant", "F = 96500 C/mol"]
    ]},
    { ch: "Chemical Kinetics", f: [
      ["Rate law", "rate = k[A]ⁿ"],
      ["First-order rate constant", "k = (2.303/t) log([A]₀/[A])"],
      ["First-order half-life", "t½ = 0.693 / k"],
      ["Zero-order half-life", "t½ = [A]₀ / 2k"],
      ["Arrhenius equation", "k = A e^(−Ea/RT)"]
    ]},
    { ch: "Solid State", f: [
      ["Density of a unit cell", "ρ = (Z × M) / (a³ × Nₐ)"],
      ["Atoms per unit cell (Z)", "1 (simple cubic), 2 (bcc), 4 (fcc)"],
      ["Packing efficiency", "52.4% (sc), 68% (bcc), 74% (fcc / hcp)"]
    ]}
  ],

  maths: [
    { ch: "Quadratic Equations and Sequences", f: [
      ["Roots of ax² + bx + c = 0", "x = (−b ± √(b² − 4ac)) / 2a"],
      ["Sum and product of roots", "α + β = −b/a,   αβ = c/a"],
      ["AP: nth term", "aₙ = a + (n − 1)d"],
      ["AP: sum of n terms", "Sₙ = (n/2)[2a + (n − 1)d]"],
      ["GP: sum of n terms", "Sₙ = a(rⁿ − 1) / (r − 1)"],
      ["Infinite GP (|r| < 1)", "S∞ = a / (1 − r)"]
    ]},
    { ch: "Trigonometry", f: [
      ["Basic identity", "sin²θ + cos²θ = 1"],
      ["Sine of sum / difference", "sin(A ± B) = sinA cosB ± cosA sinB"],
      ["Cosine of sum / difference", "cos(A ± B) = cosA cosB ∓ sinA sinB"],
      ["Tangent of sum", "tan(A + B) = (tanA + tanB) / (1 − tanA tanB)"],
      ["Double angle (sine)", "sin2A = 2 sinA cosA"],
      ["Double angle (cosine)", "cos2A = cos²A − sin²A = 1 − 2sin²A"]
    ]},
    { ch: "Straight Line", f: [
      ["Distance between two points", "d = √((x₂ − x₁)² + (y₂ − y₁)²)"],
      ["Slope", "m = (y₂ − y₁) / (x₂ − x₁)"],
      ["Point-slope form", "y − y₁ = m(x − x₁)"],
      ["Distance of a point from a line", "d = |ax₁ + by₁ + c| / √(a² + b²)"],
      ["Angle between two lines", "tanθ = |(m₁ − m₂) / (1 + m₁m₂)|"]
    ]},
    { ch: "Circle and Conics", f: [
      ["Circle with centre (h, k)", "(x − h)² + (y − k)² = r²"],
      ["General circle", "x² + y² + 2gx + 2fy + c = 0;  centre (−g, −f),  r = √(g² + f² − c)"],
      ["Parabola", "y² = 4ax;  focus (a, 0)"],
      ["Ellipse eccentricity", "e = √(1 − b²/a²)"],
      ["Hyperbola eccentricity", "e = √(1 + b²/a²)"]
    ]},
    { ch: "Permutations and Combinations", f: [
      ["Permutations", "nPr = n! / (n − r)!"],
      ["Combinations", "nCr = n! / (r!(n − r)!)"],
      ["Symmetry", "nCr = nC(n − r)"]
    ]},
    { ch: "Differentiation", f: [
      ["Power rule", "d/dx (xⁿ) = nxⁿ⁻¹"],
      ["Sine", "d/dx (sin x) = cos x"],
      ["Cosine", "d/dx (cos x) = −sin x"],
      ["Exponential", "d/dx (eˣ) = eˣ"],
      ["Natural logarithm", "d/dx (ln x) = 1/x"],
      ["Product rule", "(uv)′ = u′v + uv′"],
      ["Quotient rule", "(u/v)′ = (u′v − uv′) / v²"]
    ]},
    { ch: "Integration", f: [
      ["Power rule", "∫xⁿ dx = xⁿ⁺¹/(n + 1) + C   (n ≠ −1)"],
      ["Reciprocal", "∫(1/x) dx = ln|x| + C"],
      ["Exponential", "∫eˣ dx = eˣ + C"],
      ["Sine", "∫sin x dx = −cos x + C"],
      ["Cosine", "∫cos x dx = sin x + C"],
      ["Integration by parts", "∫u·v dx = u∫v dx − ∫(u′ ∫v dx) dx"]
    ]},
    { ch: "Vectors and 3D Geometry", f: [
      ["Dot product", "a·b = |a||b| cosθ"],
      ["Cross product (magnitude)", "|a × b| = |a||b| sinθ"],
      ["Direction cosines", "l² + m² + n² = 1"],
      ["Distance between two points in 3D", "d = √(Δx² + Δy² + Δz²)"]
    ]},
    { ch: "Matrices and Determinants", f: [
      ["Inverse of a matrix", "A⁻¹ = adj(A) / |A|"],
      ["Determinant of a product", "|AB| = |A||B|"],
      ["Transpose of a product", "(AB)ᵀ = BᵀAᵀ"]
    ]},
    { ch: "Probability", f: [
      ["Addition rule", "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)"],
      ["Conditional probability", "P(A|B) = P(A ∩ B) / P(B)"],
      ["Binomial distribution", "P(X = r) = nCr · pʳ · qⁿ⁻ʳ"],
      ["Binomial mean and variance", "mean = np,   variance = npq"]
    ]}
  ]
};

const QUESTIONS = {
  physics: [
    { ch: "Kinematics", q: "A car starts from rest with an acceleration of 2 m/s². How far does it travel in 5 s?",
      o: ["10 m", "25 m", "50 m", "100 m"], a: 1, s: "s = ut + ½at² = 0 + ½ × 2 × 5² = 25 m." },
    { ch: "Kinematics", q: "A projectile is fired at 45° with a speed of 20 m/s. Taking g = 10 m/s², its range is:",
      o: ["20 m", "40 m", "80 m", "10 m"], a: 1, s: "R = u² sin2θ / g = 400 × 1 / 10 = 40 m." },
    { ch: "Work and Energy", q: "The kinetic energy of a 2 kg body moving at 3 m/s is:",
      o: ["3 J", "6 J", "9 J", "18 J"], a: 2, s: "KE = ½mv² = ½ × 2 × 9 = 9 J." },
    { ch: "Gravitation", q: "At a height equal to the Earth's radius above the surface, the acceleration due to gravity is:",
      o: ["g/2", "g/4", "g/8", "2g"], a: 1, s: "Distance from the centre becomes 2R, and g ∝ 1/r², so g′ = g/4." },
    { ch: "Oscillations", q: "A 1 kg mass hangs from a spring of constant 100 N/m. Its time period is:",
      o: ["π/5 s", "π/10 s", "2π s", "10π s"], a: 0, s: "T = 2π√(m/k) = 2π√(1/100) = 2π/10 = π/5 s." },
    { ch: "Current Electricity", q: "Resistors of 6 Ω and 3 Ω are connected in parallel. The equivalent resistance is:",
      o: ["9 Ω", "4.5 Ω", "2 Ω", "18 Ω"], a: 2, s: "R = (6 × 3)/(6 + 3) = 18/9 = 2 Ω." },
    { ch: "Optics", q: "An object is 30 cm from a convex lens of focal length 20 cm. The image distance is:",
      o: ["12 cm", "30 cm", "60 cm", "90 cm"], a: 2, s: "1/v = 1/f + 1/u = 1/20 − 1/30 = 1/60, so v = 60 cm." },
    { ch: "Modern Physics", q: "A radioactive sample has a half-life of 10 days. What fraction remains after 30 days?",
      o: ["1/2", "1/4", "1/8", "1/16"], a: 2, s: "30 days = 3 half-lives, so (1/2)³ = 1/8 remains." }
  ],
  chemistry: [
    { ch: "Mole Concept", q: "How many moles are present in 11 g of CO₂ (molar mass 44 g/mol)?",
      o: ["0.25", "0.5", "1", "2"], a: 0, s: "n = m/M = 11/44 = 0.25 mol." },
    { ch: "Solutions", q: "4 g of NaOH (molar mass 40) is dissolved to make 500 mL of solution. Its molarity is:",
      o: ["0.1 M", "0.2 M", "0.4 M", "0.8 M"], a: 1, s: "Moles = 4/40 = 0.1 mol; volume = 0.5 L; M = 0.1/0.5 = 0.2 M." },
    { ch: "Ionic Equilibrium", q: "What is the pH of a 0.01 M HCl solution?",
      o: ["1", "2", "3", "12"], a: 1, s: "HCl is a strong acid, so [H⁺] = 10⁻² M and pH = 2." },
    { ch: "States of Matter", q: "Under the same conditions, how many times faster does H₂ diffuse than O₂?",
      o: ["2", "4", "8", "16"], a: 1, s: "r(H₂)/r(O₂) = √(32/2) = √16 = 4." },
    { ch: "Chemical Kinetics", q: "A first-order reaction has k = 0.0693 min⁻¹. Its half-life is:",
      o: ["1 min", "5 min", "10 min", "100 min"], a: 2, s: "t½ = 0.693/k = 0.693/0.0693 = 10 min." },
    { ch: "Electrochemistry", q: "Zn has E° = −0.76 V and Cu has E° = +0.34 V. The standard EMF of a Zn–Cu cell is:",
      o: ["0.42 V", "1.10 V", "−1.10 V", "0.76 V"], a: 1, s: "E°cell = E°cathode − E°anode = 0.34 − (−0.76) = 1.10 V." },
    { ch: "Thermodynamics", q: "For a reaction ΔH = −40 kJ and ΔS = −100 J/K at 300 K. ΔG is:",
      o: ["−10 kJ", "+10 kJ", "−70 kJ", "+70 kJ"], a: 0, s: "ΔG = ΔH − TΔS = −40 − 300 × (−0.1) = −40 + 30 = −10 kJ." },
    { ch: "Solid State", q: "How many atoms are present per unit cell of a face-centred cubic (fcc) lattice?",
      o: ["1", "2", "4", "8"], a: 2, s: "8 corners × 1/8 + 6 faces × 1/2 = 1 + 3 = 4 atoms." }
  ],
  maths: [
    { ch: "Quadratic Equations", q: "What is the sum of the roots of 2x² − 6x + 1 = 0?",
      o: ["3", "−3", "1/2", "6"], a: 0, s: "Sum of roots = −b/a = 6/2 = 3." },
    { ch: "Trigonometry", q: "If sin A = 3/5, then cos 2A is:",
      o: ["7/25", "24/25", "16/25", "−7/25"], a: 0, s: "cos2A = 1 − 2sin²A = 1 − 2 × 9/25 = 7/25." },
    { ch: "Differentiation", q: "The derivative of x³ + sin x with respect to x is:",
      o: ["3x² − cos x", "3x² + cos x", "x² + cos x", "3x + cos x"], a: 1, s: "d/dx (x³) = 3x² and d/dx (sin x) = cos x." },
    { ch: "Integration", q: "The value of ∫ from 0 to 2 of (2x + 3) dx is:",
      o: ["7", "10", "12", "14"], a: 1, s: "[x² + 3x] from 0 to 2 = (4 + 6) − 0 = 10." },
    { ch: "Probability", q: "Two fair coins are tossed. The probability of getting at least one head is:",
      o: ["1/4", "1/2", "3/4", "1"], a: 2, s: "P = 1 − P(no head) = 1 − 1/4 = 3/4." },
    { ch: "Binomial Distribution", q: "For a binomial distribution with n = 10 and p = 0.3, the variance is:",
      o: ["3", "2.1", "0.21", "7"], a: 1, s: "Variance = npq = 10 × 0.3 × 0.7 = 2.1." },
    { ch: "Combinations", q: "The value of 5C2 is:",
      o: ["5", "10", "20", "25"], a: 1, s: "5C2 = 5!/(2! × 3!) = 10." },
    { ch: "Vectors", q: "If a = (1, 2, 3) and b = (4, −5, 6), then a·b equals:",
      o: ["12", "20", "0", "32"], a: 0, s: "a·b = 1×4 + 2×(−5) + 3×6 = 4 − 10 + 18 = 12." },
    { ch: "Straight Line", q: "The distance of the point (3, 4) from the line 3x + 4y − 5 = 0 is:",
      o: ["3", "4", "5", "20/7"], a: 1, s: "d = |3×3 + 4×4 − 5| / √(3² + 4²) = 20/5 = 4." },
    { ch: "Sequences", q: "The sum of the first 10 terms of the AP 2, 5, 8, … is:",
      o: ["155", "145", "165", "310"], a: 0, s: "Sₙ = (n/2)[2a + (n − 1)d] = 5 × [4 + 27] = 155." }
  ]
};

/* Admission roadmap (first-year B.E. / B.Tech through MHT CET, based on the 2026 CAP process).
   Dates, fees and rules change every year, so the page tells students to confirm on the official portal. */
const ROADMAP = [
  { phase: "Phase 1: Before the exam", steps: [
    { t: "Check eligibility and register for MHT CET",
      d: "Everything starts on the official CET Cell portal.",
      do: ["Read the information brochure for eligibility and the exam pattern", "Fill the online form, upload your photo and signature, and pay the fee", "Save the confirmation page and your login details"],
      tip: "Write your name exactly as it appears on your Class 10 marksheet. Spelling mismatches cause trouble in document verification." },
    { t: "Download the admit card and take the exam",
      d: "You will get a date, shift and centre for the PCM group paper.",
      do: ["Download the admit card and check the centre and shift", "Carry the admit card and a valid photo ID", "Reach the centre early"],
      tip: "Keep a printed copy of the admit card and do a practice trip to the centre if it is far." },
    { t: "Check your result and save the scorecard",
      d: "Your result is shown as a percentile, and that percentile decides your merit.",
      do: ["Download the scorecard and note your percentile", "Try the college predictor on this site to see realistic options", "Save the scorecard as a PDF, because you will upload it later"],
      tip: "The predictor is a guide, not a promise. Real cutoffs change every year." }
  ]},
  { phase: "Phase 2: Get ready for CAP", steps: [
    { t: "Collect your documents early",
      d: "CAP means Centralised Admission Process, the online system that gives out engineering seats in Maharashtra.",
      do: ["MHT CET scorecard and admit card", "Class 10 and Class 12 marksheets", "Domicile or nationality certificate", "Category documents if you claim a reservation: caste certificate, caste validity, non-creamy layer, and EWS or income certificate where applicable", "Passport-size photo, signature and photo ID"],
      tip: "Caste validity and non-creamy layer certificates can take weeks. Apply before CAP opens, not after." },
    { t: "Register for CAP and choose how to verify documents",
      d: "Register once on the CET Cell admission portal using your MHT CET details.",
      do: ["Fill the application and upload your documents", "Pay the application fee", "Choose online e-scrutiny or verification at a Facilitation Centre, whichever is offered that year"],
      tip: "Without a valid CAP registration you cannot fill options or receive a seat." },
    { t: "Get your documents verified",
      d: "Your application is confirmed only after verification.",
      do: ["Complete e-scrutiny or visit the Facilitation Centre", "Check the verification status on your login", "Fix any discrepancy remark before the deadline"],
      tip: "Do not leave verification for the last day. Portals get slow and deadlines are strict." },
    { t: "Study the merit lists and seat matrix",
      d: "Merit mainly follows your MHT CET percentile.",
      do: ["Check the provisional merit list for mistakes in your details", "Report any error through the portal as instructed", "Check the final merit list and the seat matrix to see how many seats each branch has"],
      tip: "A wrong entry in the merit list can cost you a seat, so check every detail." }
  ]},
  { phase: "Phase 3: Option form and seat allotment", steps: [
    { t: "Make your option form",
      d: "You list colleges and branches in the order you prefer. Seats are given by merit and your preference order.",
      do: ["Shortlist with the college predictor and last year's cutoffs", "Mix ambitious, realistic and safe choices", "Put your favourite first and keep the order honest", "Confirm the form and save a PDF copy"],
      tip: "Only list options you would really join. If you get your first preference, the seat is locked for you." },
    { t: "Check your allotment",
      d: "Results come out round by round.",
      do: ["Log in on the result day and open the allotment letter", "Note the college, branch, choice number and last date", "Download and save the letter"],
      tip: "Read the notice for every round. Rules and dates can change between rounds." },
    { t: "Choose Freeze or Betterment",
      d: "What you do next depends on which preference you got.",
      do: ["First preference allotted (auto-freeze): you must accept, pay the seat acceptance fee and report. You cannot take part in later rounds.", "Lower preference and you are happy: choose Freeze, pay the fee and report. You leave the CAP rounds.", "Lower preference and you want better: choose Betterment (also called Float). You keep the seat for now and can move up in the next round."],
      tip: "Betterment is not offered after the final round, and a missed deadline can cancel your seat." },
    { t: "Pay the seat acceptance fee and report on time",
      d: "Do this inside the window shown on the portal.",
      do: ["Pay the fee online through your login", "Self-verify or report to the allotted institute as the notice says", "Keep the payment receipt"],
      tip: "Deadlines are sometimes extended, but never plan on it." },
    { t: "Repeat for the next rounds",
      d: "If you chose Betterment, you can try for a better seat.",
      do: ["Check the new seat matrix and vacancies", "Edit your option form when it reopens before each round", "Check the new allotment and choose Freeze or Betterment again"],
      tip: "In the last round, take the best seat you can, because there is no betterment after it." }
  ]},
  { phase: "Phase 4: Confirm your admission", steps: [
    { t: "Report to the college with your originals",
      d: "Your seat is real only after the college confirms your admission.",
      do: ["Take the scorecard, CAP allotment letter, final merit letter, Class 10 and 12 marksheets and your category documents", "Carry the originals and a set of photocopies", "Pay the college fee as asked and collect the receipt"],
      tip: "Keep the fee receipt and the admission confirmation safe. You will need them all year." },
    { t: "If you have no seat, watch for later rounds",
      d: "Seats left empty after CAP are filled in later rounds or at institute level.",
      do: ["Follow official notices for vacancy rounds", "Register for any non-CAP or institute-level process if you did not get a seat"],
      tip: "Keep checking the official portal and your preferred colleges' notices." }
  ]}
];

const ROADMAP_MISTAKES = [
  "Leaving documents or verification for the last day",
  "Putting colleges in the wrong order, or listing ones you would never join",
  "Choosing Freeze without knowing it ends your chance in later rounds",
  "Missing the seat acceptance or reporting deadline",
  "Trusting forwarded messages instead of the official portal",
  "Not saving PDFs of your application, option form and allotment letters"
];

/* Study plan for the last 2 months (PCM group), based on the 2026 exam pattern. */
const PREP_PHASES = [
  { phase: "Weeks 1 and 2: Know where you stand", steps: [
    { t: "Get the syllabus and exam pattern straight",
      d: "Plan around how the paper really works.",
      do: ["Download the current brochure and syllabus from the official CET Cell site", "Remember the paper: 150 MCQs in 3 hours, Maths 50 questions of 2 marks, Physics 50 and Chemistry 50 of 1 mark each", "About 80% of questions come from Class 12 and 20% from Class 11, so give Class 12 most of your time", "Use the Maharashtra State Board textbooks as your base"],
      tip: "There is no negative marking, so never leave a question blank." },
    { t: "Take a full mock test to find your starting point",
      d: "You cannot plan well until you know what is weak.",
      do: ["Attempt a full-length paper in 3 hours without breaks", "Write down your score in each subject", "List the chapters where you got questions wrong or skipped them"],
      tip: "The first score is only a starting point. Do not judge yourself by it." },
    { t: "Build your chapter tracker",
      d: "A simple table keeps the next 8 weeks organised.",
      do: ["List every chapter and mark it strong, medium or weak", "Start with high-weight Class 12 chapters", "Set one clear weekly target for each subject"],
      tip: "Use the free formula sheets and question bank on this site for quick chapter checks." },
    { t: "Fix a daily routine you can keep",
      d: "Consistency beats one heroic week.",
      do: ["Study in 90-minute blocks, like the two 90-minute sections of the exam", "Touch all three subjects every day, with extra practice time on Maths and Physics", "Keep a regular sleep time and one lighter day each week"],
      tip: "A routine you can follow for 8 weeks beats a tough one you drop in week 2." }
  ]},
  { phase: "Weeks 3 and 4: Finish concepts, build accuracy", steps: [
    { t: "Close the gaps in your weak chapters",
      d: "Fix weak chapters one at a time, instead of reading everything again.",
      do: ["Study one weak chapter from the State Board textbook", "Make a one-page sheet of formulas or reactions for it", "Solve 20 to 30 questions and check the answers the same day"],
      tip: "Finish all new syllabus by the end of week 4. The later weeks are for practice." },
    { t: "Practise chapter-wise with a timer",
      d: "Time pressure is part of the exam, so practise with it from now on.",
      do: ["Solve in sets of about 25 questions with a timer", "Aim for roughly 1 minute per Physics or Chemistry question and under 2 minutes per Maths question", "Skip a question that eats too much time and come back to it"],
      tip: "Speed comes from solving sets, not from rereading theory." },
    { t: "Keep an error log",
      d: "Your own mistakes are the best revision material.",
      do: ["Write down every wrong answer and the reason: concept gap, silly error, calculation slip or guess", "Read the log twice a week", "Turn repeated mistakes into short flashcards"],
      tip: "Most students lose marks to the same few mistakes. The log shows yours." }
  ]},
  { phase: "Weeks 5 and 6: Mock test phase", steps: [
    { t: "Take a full mock every 2 to 3 days",
      d: "Treat each mock like the real paper.",
      do: ["Sit the full 3 hours in one go, at the same time of day as your exam slot", "Keep your phone away and use only what the exam allows", "Attempt every question, since wrong answers cost nothing"],
      tip: "If you are stuck near the end, mark an option anyway. There is no negative marking." },
    { t: "Review every mock the same day",
      d: "The review teaches more than the test itself.",
      do: ["Spend at least as long reviewing as you spent testing", "Add every mistake to your error log", "Redo the wrong questions after two days"],
      tip: "A mock you do not review is wasted time." },
    { t: "Sharpen speed and strategy",
      d: "Small habits add marks.",
      do: ["Find the order of attempting questions that works best for you and keep it", "Practise standard results and calculation shortcuts in Maths", "Track your score in each subject across mocks to see where marks are growing"],
      tip: "Maths carries half of all marks, so protect your Maths accuracy." }
  ]},
  { phase: "Weeks 7 and 8: Revise and stay calm", steps: [
    { t: "Revise from your own notes",
      d: "Use what you have already built.",
      do: ["Go through the formula sheets, reaction lists and your error log", "Solve previous years' papers and sample papers", "Do short daily tests on your weakest chapters"],
      tip: "Do not start new topics or new books in the last 10 days." },
    { t: "Keep the last week light and steady",
      d: "You want a fresh mind on exam day.",
      do: ["Study in shorter sessions and revise instead of learning", "Take one light mock early in the week", "Go to bed on time every night"],
      tip: "Rest helps recall more than extra late-night hours. Skip the score comparisons with friends." },
    { t: "Prepare for exam day",
      d: "Remove every avoidable problem.",
      do: ["Print your admit card and keep a valid photo ID ready", "Check the centre address and plan the journey the day before", "Read the instructions on the admit card and follow the centre's rules", "Watch the clock for each 90-minute section"],
      tip: "Reach early, breathe, and start with questions you are sure about." }
  ]}
];

const PREP_MISTAKES = [
  "Starting new books or new coaching material in the last month",
  "Skipping mocks because the syllabus is not finished",
  "Taking mocks but never reviewing them",
  "Ignoring Class 11 chapters, which bring about 20% of the questions",
  "Leaving questions blank, even though there is no negative marking",
  "Studying all night and skipping sleep before mocks and the exam"
];

const PREP_DAILY = [
  "Block 1 (90 min): Maths practice, while you are freshest",
  "Block 2 (90 min): Physics, concepts plus numericals",
  "Break and lunch",
  "Block 3 (90 min): Chemistry, theory plus numericals",
  "Block 4 (60 min): a timed set of 25 mixed questions",
  "Last 30 min: formula sheet and error log, then sleep on time",
  "Adjust the timings to your college or school schedule"
];

const ROADMAPS = {
  prep: {
    label: "2-month study plan",
    key: "pp-done",
    title: "How to prepare for MHT CET in the last 2 months",
    sub: "Eight weeks in four phases for the PCM group. Tick each step when you finish it and we will remember your progress on this device.",
    note: "This plan follows the 2026 pattern: 150 MCQs in 3 hours, no negative marking, about 20% of questions from Class 11 and 80% from Class 12 of the Maharashtra State Board syllabus. Check the current year's brochure on the {link} in case anything changes.",
    link: { text: "official CET Cell portal", href: "https://cetcell.mahacet.org" },
    phases: PREP_PHASES,
    mistakes: PREP_MISTAKES,
    extras: [{ title: "Sample daily timetable", items: PREP_DAILY }]
  },
  admission: {
    label: "Admission process",
    key: "rm-done",
    title: "Roadmap to admission",
    sub: "From MHT CET registration to your first day in college. Tick each step when you finish it and we will remember your progress on this device.",
    note: "This roadmap is for first-year B.E. / B.Tech admission through MHT CET and follows the 2026 CAP process. Dates, fees and rules change every year, so confirm everything on the {link}.",
    link: { text: "official CET Cell portal", href: "https://cetcell.mahacet.org" },
    phases: ROADMAP,
    mistakes: ROADMAP_MISTAKES,
    extras: []
  }
};
