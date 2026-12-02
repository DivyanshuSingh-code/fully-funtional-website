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
