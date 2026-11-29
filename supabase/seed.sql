-- ============================================================================
-- CENTRAL LIBRARY: SEED DATA (40 Books, 15 Resources, Requests, Alerts)
-- ============================================================================

-- 1. BOOKS CATALOGUE (40 Realistic College Textbooks & References)
insert into public.books (id, title, author, subject, category, edition_year, isbn, description, shelf_location, total_copies, available_copies, status)
values
  ('10000000-0000-0000-0000-000000000001', 'Introduction to Algorithms', 'Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, Clifford Stein', 'Computer Science', 'Core Text', '4th Edition (2022)', '978-0262046305', 'Comprehensive textbook covering modern algorithmic paradigms, dynamic programming, graph algorithms, and NP-completeness.', 'CS-ALG-01', 8, 3, 'available'),
  ('10000000-0000-0000-0000-000000000002', 'Operating System Concepts', 'Abraham Silberschatz, Peter B. Galvin, Greg Gagne', 'Computer Science', 'Core Text', '10th Edition (2018)', '978-1119800361', 'Fundamental operating systems architecture: virtualization, storage management, concurrency, deadlocks, and distributed systems.', 'CS-SYS-03', 6, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000003', 'Database System Concepts', 'Abraham Silberschatz, Henry F. Korth, S. Sudarshan', 'Information Technology', 'Core Text', '7th Edition (2019)', '978-0078022159', 'Relational data models, SQL-99, indexing schemes (B-Trees, hashing), query optimization, transaction recovery, and NoSQL.', 'IT-DBS-02', 7, 2, 'available'),
  ('10000000-0000-0000-0000-000000000004', 'Computer Networking: A Top-Down Approach', 'James F. Kurose, Keith W. Ross', 'Electronics & Comm', 'Core Text', '8th Edition (2021)', '978-0136681557', 'Internet protocol suite examined from application layer down to link layer, including congestion control and wireless networks.', 'EC-NET-01', 5, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000005', 'Modern Control Engineering', 'Katsuhiko Ogata', 'Electrical Engineering', 'Reference', '5th Edition (2010)', '978-0136156734', 'State-space analysis, root-locus techniques, PID controllers, transient response analysis, and MATLAB computational methods.', 'EE-CTL-04', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000006', 'Signals and Systems', 'Alan V. Oppenheim, Alan S. Willsky, S. Hamid Nawab', 'Electronics & Comm', 'Core Text', '2nd Edition (1997)', '978-0138147570', 'Continuous and discrete-time Fourier series, Laplace transforms, z-transforms, filtering, sampling theory, and modulation.', 'EC-SIG-02', 6, 2, 'available'),
  ('10000000-0000-0000-0000-000000000007', 'Microelectronic Circuits', 'Adel S. Sedra, Kenneth C. Smith, Tony Chan Carusone', 'Electronics & Comm', 'Core Text', '8th Edition (2020)', '978-0190853464', 'Bipolar and MOS transistor physics, operational amplifier circuits, frequency response, feedback configurations, and IC design.', 'EC-CKT-05', 5, 3, 'available'),
  ('10000000-0000-0000-0000-000000000008', 'Engineering Mechanics: Statics and Dynamics', 'R.C. Hibbeler', 'Mechanical Engineering', 'Core Text', '14th Edition (2016)', '978-0133918922', 'Vector equilibrium of particles and rigid bodies, structural trusses, internal shear-moment diagrams, kinematics, and kinetics.', 'ME-MEC-01', 8, 4, 'available'),
  ('10000000-0000-0000-0000-000000000009', 'Fundamentals of Thermodynamics', 'Claus Borgnakke, Richard E. Sonntag', 'Mechanical Engineering', 'Core Text', '10th Edition (2020)', '978-1119721765', 'Classical thermodynamic laws, entropy calculations, ideal vapor cycles, gas turbine propulsion, and combustion stoichiometry.', 'ME-THM-03', 4, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000010', 'Fluid Mechanics', 'Frank M. White, Henry Xue', 'Mechanical Engineering', 'Reference', '9th Edition (2021)', '978-1260575545', 'Navier-Stokes equations, boundary layer theory, pipe flow losses, dimensional similitude, and compressible nozzle flows.', 'ME-FLD-02', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000011', 'Structural Analysis', 'Aslam Kassimali', 'Civil Engineering', 'Core Text', '6th Edition (2020)', '978-1337630931', 'Statically determinate and indeterminate structures, slope-deflection methods, moment distribution, and matrix stiffness analysis.', 'CE-STR-01', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000012', 'Soil Mechanics and Foundations', 'Muni Budhu', 'Civil Engineering', 'Reference', '3rd Edition (2011)', '978-0470556849', 'Effective stress principle, consolidation settlement, Mohr-Coulomb shear strength, bearing capacity of footings, and slope stability.', 'CE-GEO-02', 3, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000013', 'Reinforced Concrete Design', 'S. Unnikrishna Pillai, Devdas Menon', 'Civil Engineering', 'Standard Code Guide', '4th Edition (2021)', '978-9354600128', 'Limit state design conforming to IS 456:2000 for flexural members, shear beams, torsion, compression columns, and foundation slabs.', 'CE-CON-04', 6, 3, 'available'),
  ('10000000-0000-0000-0000-000000000014', 'Advanced Engineering Mathematics', 'Erwin Kreyszig', 'Mathematics', 'Core Text', '10th Edition (2011)', '978-0470458365', 'Ordinary differential equations, Fourier transforms, partial differential equations, complex analysis, and vector calculus.', 'MA-ENG-01', 10, 5, 'available'),
  ('10000000-0000-0000-0000-000000000015', 'Linear Algebra and Its Applications', 'Gilbert Strang', 'Mathematics', 'Reference', '5th Edition (2016)', '978-0030105678', 'Vector spaces, orthogonal projections, Gram-Schmidt orthogonalization, eigenvalues, singular value decomposition (SVD).', 'MA-LAL-02', 6, 2, 'available'),
  ('10000000-0000-0000-0000-000000000016', 'Probability and Statistics for Engineers', 'Richard A. Johnson, Irwin Miller, John E. Freund', 'Mathematics', 'Core Text', '9th Edition (2017)', '978-0134494043', 'Discrete/continuous distributions, hypothesis testing, ANOVA, linear regression, Markov chains, and reliability assessment.', 'MA-STA-03', 5, 3, 'available'),
  ('10000000-0000-0000-0000-000000000017', 'Discrete Mathematics and Its Applications', 'Kenneth H. Rosen', 'Computer Science', 'Core Text', '8th Edition (2019)', '978-1259676512', 'Propositional logic, set theory, induction, recurrence relations, graph connectivity, Euler/Hamiltonian paths, and boolean algebra.', 'CS-DSC-02', 7, 4, 'available'),
  ('10000000-0000-0000-0000-000000000018', 'Compilers: Principles, Techniques, and Tools', 'Alfred V. Aho, Monica S. Lam, Ravi Sethi, Jeffrey D. Ullman', 'Computer Science', 'Reference', '2nd Edition (2006)', '978-0321486813', 'Lexical parsing (LL/LR tables), syntax-directed translation, intermediate code generation, data-flow analysis, and optimization.', 'CS-CMP-05', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000019', 'Artificial Intelligence: A Modern Approach', 'Stuart Russell, Peter Norvig', 'Computer Science', 'Core Text', '4th Edition (2020)', '978-0134610993', 'Informed search, adversarial minimax, constraint satisfaction, probabilistic reasoning, reinforcement learning, and deep models.', 'CS-ART-01', 6, 2, 'available'),
  ('10000000-0000-0000-0000-000000000020', 'Deep Learning', 'Ian Goodfellow, Yoshua Bengio, Aaron Courville', 'Computer Science', 'Monograph', '1st Edition (2016)', '978-0262035613', 'Deep feedforward networks, regularization, convolutional architectures, sequence models, autoencoders, and generative models.', 'CS-LRN-03', 4, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000021', 'Electric Machinery Fundamentals', 'Stephen J. Chapman', 'Electrical Engineering', 'Core Text', '5th Edition (2011)', '978-0073529547', 'Transformers, AC synchronous generators, three-phase induction machines, DC motor characteristics, and power ratings.', 'EE-MCH-01', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000022', 'Power System Analysis', 'John J. Grainger, William D. Stevenson Jr.', 'Electrical Engineering', 'Core Text', '1st Edition (1994)', '978-0070612938', 'Transmission line modeling, symmetrical components, power flow algorithms (Gauss-Seidel, Newton-Raphson), and fault studies.', 'EE-PWR-02', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000023', 'Digital Signal Processing: Principles, Algorithms & Apps', 'John G. Proakis, Dimitris G. Manolakis', 'Electronics & Comm', 'Core Text', '4th Edition (2007)', '978-0131873742', 'Discrete-time system characterization, FFT algorithms, FIR/IIR filter design, adaptive filtering, and finite register length effects.', 'EC-DSP-03', 5, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000024', 'Electromagnetic Waves and Radiating Systems', 'Edward C. Jordan, Keith G. Balmain', 'Electronics & Comm', 'Classic Reference', '2nd Edition (1968)', '978-0132499958', 'Maxwell field equations, plane wave propagation, waveguides, cavity resonators, dipole antennas, and radiation patterns.', 'EC-EMW-04', 3, 1, 'available'),
  ('10000000-0000-0000-0000-000000000025', 'Heat and Mass Transfer: Fundamentals & Applications', 'Yunus A. Cengel, Afshin J. Ghajar', 'Mechanical Engineering', 'Core Text', '6th Edition (2020)', '978-0073398181', 'Steady and transient conduction, forced convection over surfaces, boiling/condensation, radiation exchange, and heat exchangers.', 'ME-HTM-04', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000026', 'Manufacturing Engineering and Technology', 'Serope Kalpakjian, Steven R. Schmid', 'Mechanical Engineering', 'Reference', '8th Edition (2020)', '978-0135228609', 'Metal casting, forming, machining, additive manufacturing, metrology, and CNC manufacturing economics.', 'ME-MFG-01', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000027', 'Environmental Engineering: Fundamentals, Sustainability & Design', 'James R. Mihelcic, Julie B. Zimmerman', 'Civil Engineering', 'Core Text', '2nd Edition (2014)', '978-1118741498', 'Water quality parameters, wastewater treatment plant sizing, air pollutant dispersion, solid waste management, and green metrics.', 'CE-ENV-03', 4, 2, 'available'),
  ('10000000-0000-0000-0000-000000000028', 'Surveying: Theory and Practice', 'James M. Anderson, Edward M. Mikhail', 'Civil Engineering', 'Standard Guide', '7th Edition (1998)', '978-0070159143', 'Leveling methods, theodolite traversing, triangulation adjustments, tachometry, photogrammetry, and GNSS satellite positioning.', 'CE-SUR-01', 4, 2, 'available'),
  ('10000000-0000-0000-0000-000000000029', 'Computer Architecture: A Quantitative Approach', 'John L. Hennessy, David A. Patterson', 'Computer Science', 'Advanced Text', '6th Edition (2017)', '978-0128119051', 'Instruction-level parallelism, dynamic scheduling, cache hierarchies, GPU computing, and domain-specific architectures.', 'CS-ARC-04', 5, 1, 'available'),
  ('10000000-0000-0000-0000-000000000030', 'Software Engineering: A Practitioner’s Approach', 'Roger S. Pressman, Bruce R. Maxim', 'Information Technology', 'Core Text', '9th Edition (2020)', '978-1260548006', 'Agile methodologies, requirements modeling, architectural design patterns, software testing paradigms, and DevOps release pipelines.', 'IT-SWE-01', 6, 3, 'available'),
  ('10000000-0000-0000-0000-000000000031', 'Cryptography and Network Security', 'William Stallings', 'Information Technology', 'Core Text', '8th Edition (2022)', '978-0137523658', 'Symmetric encryption (AES), public key cryptography (RSA, ECC), digital signatures, authentication protocols, and IPsec/TLS.', 'IT-SEC-03', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000032', 'VLSI Design Techniques for Analog and Digital Circuits', 'Randall L. Geiger, Phillip E. Allen, Noel R. Strader', 'Electronics & Comm', 'Monograph', '1st Edition (1990)', '978-0070232532', 'CMOS layout geometry, parasitic extraction, delay estimation, dynamic logic gates, clock distribution, and memory arrays.', 'EC-VLS-01', 3, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000033', 'Power Electronics: Converters, Applications and Design', 'Ned Mohan, Tore M. Undeland, William P. Robbins', 'Electrical Engineering', 'Core Text', '3rd Edition (2003)', '978-0471226932', 'Switch-mode DC-DC converters, phase-controlled rectifiers, PWM inverters, harmonic mitigation, and gate drive circuits.', 'EE-PEL-03', 5, 2, 'available'),
  ('10000000-0000-0000-0000-000000000034', 'Machine Design: An Integrated Approach', 'Robert L. Norton', 'Mechanical Engineering', 'Reference', '6th Edition (2020)', '978-0135184233', 'Stress concentrations, fatigue failure criteria (Goodman, Gerber), helical gears, rolling-contact bearings, and bolted joints.', 'ME-DSN-05', 4, 1, 'available'),
  ('10000000-0000-0000-0000-000000000035', 'Transportation Engineering and Planning', 'C.S. Papacostas, P.D. Prevedouros', 'Civil Engineering', 'Core Text', '3rd Edition (2001)', '978-0130814197', 'Four-step travel forecasting model, highway capacity manual standards, geometric pavement design, and signalized intersections.', 'CE-TRN-02', 3, 1, 'available'),
  ('10000000-0000-0000-0000-000000000036', 'Numerical Methods for Engineers', 'Steven C. Chapra, Raymond P. Canale', 'Mathematics', 'Core Text', '8th Edition (2021)', '978-1260571387', 'Root-finding bisection, Runge-Kutta numerical integration, finite difference methods for PDEs, and optimization.', 'MA-NUM-04', 6, 4, 'available'),
  ('10000000-0000-0000-0000-000000000037', 'Cloud Computing: Concepts, Technology & Architecture', 'Thomas Erl, Ricardo Puttini, Zaigham Mahmood', 'Information Technology', 'Specialized Text', '1st Edition (2013)', '978-0133387520', 'Multi-tenant cloud storage architectures, hypervisor pooling, SLA monitoring, and microservice container orchestration.', 'IT-CLD-04', 4, 2, 'available'),
  ('10000000-0000-0000-0000-000000000038', 'Robotics, Vision and Control', 'Peter Corke', 'Mechanical Engineering', 'Monograph', '2nd Edition (2017)', '978-3319544137', 'Forward/inverse kinematics of serial manipulators, visual servoing, spatial transforms, trajectory generation, and ROS interface.', 'ME-ROB-06', 3, 1, 'available'),
  ('10000000-0000-0000-0000-000000000039', 'Wireless Communications', 'Andrea Goldsmith', 'Electronics & Comm', 'Core Text', '1st Edition (2005)', '978-0521837163', 'Small-scale Rayleigh fading channels, path loss shadowing, capacity of wireless channels, MIMO diversity, and OFDM modulation.', 'EC-WIR-06', 4, 0, 'issued'),
  ('10000000-0000-0000-0000-000000000040', 'Principles of Communication Systems', 'Herbert Taub, Donald L. Schilling, Goutam Saha', 'Electronics & Comm', 'Classic Text', '4th Edition (2013)', '978-1259029851', 'Amplitude modulation (DSB-SC, SSB), angle frequency modulation, superheterodyne receivers, noise figure, and PCM coding.', 'EC-COM-07', 5, 2, 'available')
on conflict (id) do nothing;

-- 2. SAMPLE PROFILES (1 Admin, 3 Students)
insert into public.profiles (id, full_name, mobile, email, course_branch, year_semester, roll_number, role)
values
  ('20000000-0000-0000-0000-000000000001', 'Prof. Eleanor Vance', '+91 98450 11223', 'admin.library@college.edu', 'Library Sciences & Archives', 'Staff / Chief Librarian', 'LIB-ADMIN-01', 'admin'),
  ('20000000-0000-0000-0000-000000000002', 'Aarav Sharma', '+91 98765 43210', 'aarav.sharma@college.edu', 'Computer Science & Engineering', 'Year 3, Sem 5', '21CS1042', 'student'),
  ('20000000-0000-0000-0000-000000000003', 'Diya Iyer', '+91 98451 23456', 'diya.iyer@college.edu', 'Electronics & Communication', 'Year 2, Sem 4', '22EC0819', 'student'),
  ('20000000-0000-0000-0000-000000000004', 'Karan Patel', '+91 97312 87654', 'karan.patel@college.edu', 'Mechanical Engineering', 'Year 4, Sem 7', '20ME0311', 'student')
on conflict (id) do nothing;

-- 3. RESOURCES (15 Notes, Lecture Slides, and Previous Year Exam Question Papers)
insert into public.resources (id, title, subject, course_branch, semester_year, topic, type, file_path, file_size_bytes, mime_type, uploader_id, uploader_role, status, admin_feedback, download_count)
values
  ('30000000-0000-0000-0000-000000000001', 'Dynamic Programming & Graph Algorithms Master Summary', 'Algorithms', 'Computer Science', 'Year 2 / Sem 4', 'Bellman-Ford, Floyd-Warshall, Matrix Chain Mult', 'notes', '/resources/cs_algo_dp_graphs.pdf', 3420000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Verified and indexed in official archive.', 142),
  ('30000000-0000-0000-0000-000000000002', 'Operating Systems 2024 End-Semester Question Paper with Solutions', 'Operating Systems', 'Computer Science', 'Year 2 / Sem 4', 'Process Scheduling, Semaphores, Page Replacement', 'pyq', '/resources/os_endsem_2024_solutions.pdf', 2150000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Official university question paper key.', 298),
  ('30000000-0000-0000-0000-000000000003', 'Relational Algebra & Normalization Handwritten Notes', 'Database Systems', 'Information Technology', 'Year 2 / Sem 3', '1NF, 2NF, 3NF, BCNF, Dependency Preservation', 'notes', '/resources/dbms_normalization_handwritten.pdf', 4890000, 'application/pdf', '20000000-0000-0000-0000-000000000002', 'student', 'approved', 'High clarity notes reviewed by faculty.', 84),
  ('30000000-0000-0000-0000-000000000004', 'Signals & Systems Mid-Term Model Question Paper (2023)', 'Signals and Systems', 'Electronics & Comm', 'Year 2 / Sem 3', 'Fourier Series, LTI Convolutions, Stability', 'pyq', '/resources/ec_signals_midterm_2023.pdf', 1450000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Archived exam paper.', 67),
  ('30000000-0000-0000-0000-000000000005', 'Thermodynamic Cycles Quick Reference & Mollier Charts', 'Thermodynamics', 'Mechanical Engineering', 'Year 2 / Sem 3', 'Carnot, Rankine, Brayton, Otto & Diesel Cycles', 'pdf', '/resources/me_thermo_quick_reference.pdf', 2890000, 'application/pdf', '20000000-0000-0000-0000-000000000004', 'student', 'approved', 'Accurate state equations and formula tables.', 112),
  ('30000000-0000-0000-0000-000000000006', 'Structural Analysis: Moment Distribution Method Step-by-Step', 'Structural Analysis', 'Civil Engineering', 'Year 3 / Sem 5', 'Continuous Beams with Settlement, Non-Sway Frames', 'notes', '/resources/ce_structural_moment_dist.pdf', 3820000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Verified worked examples.', 53),
  ('30000000-0000-0000-0000-000000000007', 'Linear Algebra Eigenvalues & Diagonalization Practice Problems', 'Engineering Mathematics', 'Mathematics', 'Year 1 / Sem 2', 'Cayley-Hamilton Theorem, SVD, Gram-Schmidt', 'notes', '/resources/math_eigenvalues_practice.pdf', 1980000, 'application/pdf', '20000000-0000-0000-0000-000000000002', 'student', 'approved', 'Clean derivations and step-by-step solutions.', 175),
  ('30000000-0000-0000-0000-000000000008', 'Computer Networks 2023 Final Examination Paper', 'Computer Networks', 'Electronics & Comm', 'Year 3 / Sem 6', 'TCP Reno vs Vegas, Subnetting CIDR, CSMA/CD', 'pyq', '/resources/cn_final_2023.pdf', 1210000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Official university paper.', 91),
  ('30000000-0000-0000-0000-000000000009', 'Digital Signal Processing Filter Design Handbook', 'Signal Processing', 'Electronics & Comm', 'Year 3 / Sem 5', 'Butterworth, Chebyshev Type 1 & 2, Bilinear Z-Transform', 'pdf', '/resources/dsp_filter_design_handbook.pdf', 5120000, 'application/pdf', '20000000-0000-0000-0000-000000000003', 'student', 'approved', 'High utility practical guide.', 130),
  ('30000000-0000-0000-0000-000000000010', 'Fluid Mechanics Boundary Layer Theory Solved Problems', 'Fluid Mechanics', 'Mechanical Engineering', 'Year 2 / Sem 4', 'Blasius Solution, Von Karman Integral, Skin Friction', 'notes', '/resources/me_fluid_boundary_layers.pdf', 2410000, 'application/pdf', '20000000-0000-0000-0000-000000000004', 'student', 'approved', 'Excellent notes with annotated diagrams.', 64),
  ('30000000-0000-0000-0000-000000000011', 'Compiler Design LL(1) and LR(1) Parser Construction Notes', 'Compiler Design', 'Computer Science', 'Year 3 / Sem 6', 'First & Follow Sets, Canonical Collection of Items', 'notes', '/resources/cs_compiler_parsing.pdf', 3190000, 'application/pdf', '20000000-0000-0000-0000-000000000002', 'student', 'pending_review', null, 0),
  ('30000000-0000-0000-0000-000000000012', 'Concrete Technology Mix Design as per IS 10262:2019', 'Concrete Tech', 'Civil Engineering', 'Year 2 / Sem 4', 'Standard Standardized Calculation Sheets', 'pdf', '/resources/ce_concrete_mix_design.pdf', 4120000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Department recommended formulation guidelines.', 45),
  ('30000000-0000-0000-0000-000000000013', 'Microprocessor 8086 Assembly Programming Lab Manual', 'Microprocessors', 'Electronics & Comm', 'Year 2 / Sem 4', 'Interrupt Vector Tables, BIOS Calls, String Manipulation', 'notes', '/resources/ec_8086_assembly_lab.pdf', 2760000, 'application/pdf', '20000000-0000-0000-0000-000000000003', 'student', 'pending_review', null, 0),
  ('30000000-0000-0000-0000-000000000014', 'Machine Learning 2024 Mid-Semester Exam Paper with Answer Key', 'Artificial Intelligence', 'Computer Science', 'Year 3 / Sem 6', 'Loss Functions, Backpropagation Gradient Math, SVMs', 'pyq', '/resources/cs_ml_midsem_2024.pdf', 1870000, 'application/pdf', '20000000-0000-0000-0000-000000000001', 'admin', 'approved', 'Verified mid-term paper.', 122),
  ('30000000-0000-0000-0000-000000000015', 'Engineering Ethics and Professional Conduct Summary Sheet', 'Humanities', 'All Disciplines', 'Year 4 / Sem 7', 'Whistleblowing Protocols, IPR Patents, Environmental Duty', 'notes', '/resources/ethics_summary_guide.pdf', 1150000, 'application/pdf', '20000000-0000-0000-0000-000000000004', 'student', 'changes_requested', 'Please add citations for case study examples in section 3.', 0)
on conflict (id) do nothing;

-- 4. SAMPLE BOOK REQUESTS (Demonstrating various lifecycle states)
insert into public.book_requests (id, book_id, student_id, student_name, student_mobile, student_email, course_branch, year_semester, roll_number, message, status, submitted_at, reviewed_at, allotted_at, issued_at)
values
  (
    '40000000-0000-0000-0000-000000000001',
    '10000000-0000-0000-0000-000000000001', -- Introduction to Algorithms
    '20000000-0000-0000-0000-000000000002', -- Aarav
    'Aarav Sharma',
    '+91 98765 43210',
    'aarav.sharma@college.edu',
    'Computer Science & Engineering',
    'Year 3, Sem 5',
    '21CS1042',
    'Preparing for university competitive programming and coursework.',
    'approved_allotted',
    now() - interval '2 days',
    now() - interval '1 day',
    now() - interval '1 day',
    null
  ),
  (
    '40000000-0000-0000-0000-000000000002',
    '10000000-0000-0000-0000-000000000003', -- Database System Concepts
    '20000000-0000-0000-0000-000000000003', -- Diya
    'Diya Iyer',
    '+91 98451 23456',
    'diya.iyer@college.edu',
    'Electronics & Communication',
    'Year 2, Sem 4',
    '22EC0819',
    'Minor elective in database management.',
    'issued',
    now() - interval '6 days',
    now() - interval '5 days',
    now() - interval '5 days',
    now() - interval '4 days'
  ),
  (
    '40000000-0000-0000-0000-000000000003',
    '10000000-0000-0000-0000-000000000008', -- Engineering Mechanics
    '20000000-0000-0000-0000-000000000004', -- Karan
    'Karan Patel',
    '+91 97312 87654',
    'karan.patel@college.edu',
    'Mechanical Engineering',
    'Year 4, Sem 7',
    '20ME0311',
    'Reviewing truss analysis for capstone design calculations.',
    'submitted',
    now() - interval '4 hours',
    null,
    null,
    null
  )
on conflict (id) do nothing;

-- 5. AVAILABILITY ALERTS
insert into public.availability_alerts (id, book_id, student_id, is_active)
values
  ('50000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000002', true), -- Aarav watching OS book
  ('50000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000004', '20000000-0000-0000-0000-000000000003', true)  -- Diya watching Networks book
on conflict (id) do nothing;

-- 6. NOTES REQUESTS
insert into public.notes_requests (id, student_id, subject_topic, course_branch, semester_year, resource_type, details, status)
values
  (
    '60000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000002',
    'Distributed Systems Consensus (Raft / Paxos)',
    'Computer Science & Engineering',
    'Year 3 / Sem 6',
    'notes',
    'Need lecture summaries and state machine diagrams for lab presentation.',
    'in_progress'
  ),
  (
    '60000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000003',
    'Electromagnetic Wave Propagation Past 5-Year Question Papers',
    'Electronics & Communication',
    'Year 2 / Sem 4',
    'pyq',
    'Previous university exam papers between 2019 and 2024.',
    'submitted'
  )
on conflict (id) do nothing;

-- 7. NOTIFICATIONS
insert into public.notifications (id, recipient_id, title, message, type, related_book_id, related_request_id, is_read, created_at)
values
  (
    '70000000-0000-0000-0000-000000000001',
    '20000000-0000-0000-0000-000000000002',
    'Book Ready for Pickup',
    'Your request for "Introduction to Algorithms" has been approved and allotted. Please collect it from the circulation counter (Shelf CS-ALG-01) within 48 hours.',
    'request_update',
    '10000000-0000-0000-0000-000000000001',
    '40000000-0000-0000-0000-000000000001',
    false,
    now() - interval '1 day'
  ),
  (
    '70000000-0000-0000-0000-000000000002',
    '20000000-0000-0000-0000-000000000003',
    'Book Issued Successfully',
    'Database System Concepts was checked out to your account. Enjoy your reading and return before the semester close.',
    'request_update',
    '10000000-0000-0000-0000-000000000003',
    '40000000-0000-0000-0000-000000000002',
    true,
    now() - interval '4 days'
  )
on conflict (id) do nothing;
