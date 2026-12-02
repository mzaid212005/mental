import { PrismaClient } from "@prisma/client";
import crypto from "crypto";

const prisma = new PrismaClient();

function seedHashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return `${salt}:${hash}`;
}

async function main() {
  console.log("Seeding database with verified helplines, clinical staff, patients, and resources...");

  // Clear existing entries
  await prisma.consultationRequest.deleteMany({});
  await prisma.assessmentRecord.deleteMany({});
  await prisma.moodRecord.deleteMany({});
  await prisma.patient.deleteMany({});
  await prisma.clinicalUser.deleteMany({});
  await prisma.helpline.deleteMany({});
  await prisma.psychoEducationResource.deleteMany({});
  await prisma.mythBuster.deleteMany({});

  // 1. Seed Helplines
  const helplines = [
    {
      name: "Tele-MANAS (Govt of India)",
      phoneNumber: "14416",
      altPhoneNumber: "1800-891-4416",
      description: "National Tele Mental Health Programme of India by Ministry of Health & Family Welfare. Dedicated, 24/7 toll-free psychiatric and psychological counseling in 20+ regional Indian languages.",
      category: "CRISIS",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Kannada, Hindi, Tamil, Telugu, Malayalam, Marathi, Bengali, Odia, Gujarati, Punjabi",
      website: "https://telemanas.mohfw.gov.in",
      address: "National Coordination Cell: NIMHANS, Bengaluru",
      tollFree: true,
      verified: true,
      verificationBody: "Ministry of Health & Family Welfare (MoHFW), Govt of India",
      priority: 100, // Top emergency priority
    },
    {
      name: "KIRAN National Helpline",
      phoneNumber: "1800-599-0019",
      altPhoneNumber: null,
      description: "24/7 mental health rehabilitation helpline developed by the Department of Empowerment of Persons with Disabilities (DEPwD), offering early screening, psychological first aid, and crisis management.",
      category: "CRISIS",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Gujarati, Assamese, Bengali, Odia, Punjabi, Urdu",
      website: "https://disabilityaffairs.gov.in",
      address: "Department of Empowerment of Persons with Disabilities, New Delhi",
      tollFree: true,
      verified: true,
      verificationBody: "Ministry of Social Justice and Empowerment",
      priority: 95,
    },
    {
      name: "NIMHANS Psychosocial Support Helpline",
      phoneNumber: "080-46110007",
      altPhoneNumber: null,
      description: "Operated by the premier National Institute of Mental Health and Neurosciences (NIMHANS) in Bengaluru. Provides expert clinical psychiatric consultation, student distress counseling, and crisis intervention.",
      category: "STUDENT_YOUTH",
      scope: "KARNATAKA",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "Kannada, English, Hindi, Tamil, Telugu, Malayalam",
      website: "https://nimhans.ac.in",
      address: "Hosur Road, Bengaluru, Karnataka 560029",
      tollFree: false,
      verified: true,
      verificationBody: "NIMHANS Institute of National Importance",
      priority: 90,
    },
    {
      name: "Vandrevala Foundation Helpline",
      phoneNumber: "9999666555",
      altPhoneNumber: "+91 730 457 7475",
      description: "Free, compassionate 24/7 psychological counseling and suicide prevention hotline manned by experienced clinical psychologists and trained mental health counselors.",
      category: "CRISIS",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Hindi, Kannada, Marathi, Tamil, Telugu, Gujarati",
      website: "https://www.vandrevalafoundation.com",
      address: "Mumbai & Pan-India Virtual Centers",
      tollFree: true,
      verified: true,
      verificationBody: "Cyrus & Priya Vandrevala Foundation",
      priority: 85,
    },
    {
      name: "SAHAI Helpline (Bengaluru / Karnataka)",
      phoneNumber: "080-25497777",
      altPhoneNumber: "9886444075",
      description: "An emotional support and suicide prevention helpline founded in collaboration with NIMHANS and Rotary Bangalore. Highly trained counselors assist with severe emotional crises, academic anxiety, and depression.",
      category: "DEPRESSION",
      scope: "KARNATAKA",
      operatingHours: "10:00 AM - 08:00 PM (Mon - Sat)",
      is24x7: false,
      languages: "Kannada, English, Hindi",
      website: "https://sahaihelpline.org",
      address: "Bangalore, Karnataka",
      tollFree: false,
      verified: true,
      verificationBody: "Rotary Bangalore & NIMHANS Initiative",
      priority: 80,
    },
    {
      name: "iCALL Psychosocial Helpline (TISS)",
      phoneNumber: "9152987821",
      altPhoneNumber: "022-25521111",
      description: "Pioneered by the Tata Institute of Social Sciences (TISS). Provides free, ethical, and confidential counseling by mental health professionals for college students, youth, and marginalized individuals.",
      category: "STUDENT_YOUTH",
      scope: "NATIONAL",
      operatingHours: "08:00 AM - 10:00 PM (Mon - Sat)",
      is24x7: false,
      languages: "English, Hindi, Marathi, Malayalam, Bengali, Gujarati",
      website: "https://icallhelpline.org",
      address: "Tata Institute of Social Sciences, Mumbai",
      tollFree: false,
      verified: true,
      verificationBody: "Tata Institute of Social Sciences (TISS)",
      priority: 78,
    },
    {
      name: "Sneha Suicide Prevention Helpline",
      phoneNumber: "044-24640050",
      altPhoneNumber: "044-24640060",
      description: "A voluntary organisation committed to preventing suicide and providing unconditional emotional support to anyone feeling depressed, hopeless, or suicidal.",
      category: "CRISIS",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Tamil, Hindi",
      website: "https://snehaindia.org",
      address: "Chennai, Tamil Nadu",
      tollFree: false,
      verified: true,
      verificationBody: "Befrienders Worldwide & Sneha Trust",
      priority: 75,
    },
    {
      name: "AASRA Crisis Center",
      phoneNumber: "91-9820466726",
      altPhoneNumber: null,
      description: "24/7 confidential helpline for persons who are contemplating suicide or facing distressing emotional turbulence. Offers empathetic, non-judgmental listening.",
      category: "CRISIS",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Hindi",
      website: "http://www.aasra.info",
      address: "Navi Mumbai, Maharashtra",
      tollFree: false,
      verified: true,
      verificationBody: "AASRA Suicide Prevention NGO",
      priority: 70,
    },
    {
      name: "National Drug & Substance Abuse Helpline",
      phoneNumber: "1800-11-0031",
      altPhoneNumber: null,
      description: "Toll-free national de-addiction helpline under the Ministry of Social Justice and Empowerment for individuals and families dealing with substance dependence, withdrawal, and rehabilitation.",
      category: "SUBSTANCE_ABUSE",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "English, Hindi, Regional languages",
      website: "https://socialjustice.gov.in",
      address: "Ministry of Social Justice, New Delhi",
      tollFree: true,
      verified: true,
      verificationBody: "Govt of India - Ministry of Social Justice & Empowerment",
      priority: 65,
    },
    {
      name: "Childline & Youth Distress Helpline",
      phoneNumber: "1098",
      altPhoneNumber: null,
      description: "India's 24-hour, free emergency phone service for children, adolescents, and students in need of emergency assistance, trauma care, and mental health protection.",
      category: "STUDENT_YOUTH",
      scope: "NATIONAL",
      operatingHours: "24/7 (365 Days)",
      is24x7: true,
      languages: "All Official Indian Languages",
      website: "https://childlineindia.org",
      address: "National Emergency Service Network",
      tollFree: true,
      verified: true,
      verificationBody: "Ministry of Women and Child Development",
      priority: 60,
    },
    {
      name: "Parivarthan Counseling Helpline",
      phoneNumber: "07676602602",
      altPhoneNumber: null,
      description: "Bangalore-based counseling center offering telephone emotional counseling to anyone facing relationship struggles, work stress, anxiety, or grief.",
      category: "GENERAL",
      scope: "KARNATAKA",
      operatingHours: "01:00 PM - 10:00 PM (Mon - Fri)",
      is24x7: false,
      languages: "Kannada, English, Hindi",
      website: "https://parivarthan.org",
      address: "Indiranagar, Bengaluru, Karnataka",
      tollFree: false,
      verified: true,
      verificationBody: "Parivarthan Counseling Training & Research Society",
      priority: 55,
    },
  ];

  for (const item of helplines) {
    await prisma.helpline.create({
      data: item,
    });
  }

  // 2. Seed Myth Busters
  const mythBusters = [
    {
      myth: "Talking about suicide or self-harm will plant the idea in someone's head.",
      fact: "Asking directly about suicide in an empathetic, calm way reduces anxiety and opens a lifeline for support.",
      explanation: "Clinical studies demonstrate that asking someone if they are thinking about self-harm does not induce suicidal thoughts. Instead, it signals that you are safe, non-judgmental, and ready to listen without panic, often providing immense immediate emotional relief.",
      category: "Crisis & Suicide",
      order: 1,
    },
    {
      myth: "Only individuals who are 'crazy' or 'weak' seek counseling or therapy.",
      fact: "Therapy is proactive health maintenance, similar to consulting a doctor or trainer for physical well-being.",
      explanation: "Seeking therapy shows high self-awareness and emotional resilience. Over 80% of university counseling visitors deal with normal developmental stressors like academic load, career transitions, and relationship adjustments.",
      category: "Therapy & Help",
      order: 2,
    },
    {
      myth: "Antidepressants and psychiatric medication permanently alter your core personality.",
      fact: "Psychiatric medications restore healthy neurochemical balance without altering who you are.",
      explanation: "When prescribed by a licensed psychiatrist, medications alleviate debilitating neurobiological symptoms (e.g. chronic insomnia, overwhelming panic, inability to concentrate), enabling you to regain your baseline mental clarity and personality.",
      category: "Medication",
      order: 3,
    },
    {
      myth: "Academic burnout is merely lack of willpower or sheer laziness.",
      fact: "Burnout is an occupational and physiological syndrome caused by chronic nervous system dysregulation.",
      explanation: "The World Health Organization (WHO) classifies burnout as an occupational syndrome resulting from chronic unmanaged stress. Rest, boundaries, somatic grounding, and workload adjustments are clinical necessities, not moral failures.",
      category: "University Life",
      order: 4,
    },
    {
      myth: "Helplines like Tele-MANAS or NIMHANS are only for extreme life-or-death emergencies.",
      fact: "Helplines welcome anyone feeling overwhelmed, isolated, exam-stressed, or just needing an empathetic listener.",
      explanation: "Early intervention prevents acute distress. You do not need to be in severe danger to reach out; trained counselors are equipped to help you untangle racing thoughts, exam anxiety, or sleeplessness before it spirals.",
      category: "Helplines & Resources",
      order: 5,
    },
  ];

  for (const item of mythBusters) {
    await prisma.mythBuster.create({
      data: item,
    });
  }

  // 3. Seed Curated Psychoeducational Articles
  const articles = [
    {
      title: "VTU & Engineering Academic Stress: Overcoming Exam Burnout & Placement Anxiety",
      slug: "vtu-engineering-stress-burnout",
      category: "Academic Stress",
      summary: "A practical guide for VTU and university students on regulating nervous system overdrive during end-semester exams, project submissions, and placement season.",
      author: "Clinical Psychologist Team",
      readTimeMinutes: 4,
      tags: "VTU, Engineering, Exam Anxiety, Placement Stress, Burnout",
      published: true,
      content: `### Understanding the High-Performance Trap in Engineering

Engineering programs under VTU and major technical universities demand rigorous mental bandwidth: continuous internal assessments, laboratory vivas, complex project deadlines, and campus placement drives. When stress is sustained without recovery cycles, the sympathetic nervous system stays perpetually activated ('fight-or-flight').

#### The Neurobiology of Academic Burnout
1. **Dopamine Depletion**: Relentless all-nighters deplete prefrontal cortex reserves, leading to brain fog and executive dysfunction.
2. **Cynicism & Detachment**: Feeling disconnected from subjects you once enjoyed is a biological defense mechanism, not lack of ambition.
3. **Physical Somatization**: Tension headaches, acid reflux, and muscle knots around the neck/shoulders.

#### 4 Evidence-Based Countermeasures for Exam Week
* **The 50/10 Ultradian Rhythm**: Study with zero distraction for 50 minutes, then physically stand up, stretch, and look at the horizon for 10 minutes.
* **Brain Dump Journaling**: Before sleeping, write down every pending viva topic or assignment on paper. Externalizing tasks takes them out of working memory loops.
* **Physiological Sigh**: Take two deep inhales through your nose, followed by one long, slow exhale through your mouth. Doing this 3 times rapidly activates the parasympathetic brake.
* **De-link Self-Worth from CGPA**: Campus recruitment and technical careers value problem-solving resilience, curiosity, and adaptability far more than a single semester grade point.`,
    },
    {
      title: "Sleep Hygiene Protocols for College Students: Rewiring Your Circadian Clock",
      slug: "sleep-hygiene-circadian-rhythm",
      category: "Sleep Hygiene",
      summary: "Why all-nighters impair memory consolidation and how to establish restorative rest even in bustling hostel or PG dorms.",
      author: "Behavioral Sleep Medicine Specialist",
      readTimeMinutes: 3,
      tags: "Sleep, Circadian Rhythm, Memory Consolidation, Hostels",
      published: true,
      content: `### The Science of Memory & Rapid Eye Movement (REM)

During sleep, particularly slow-wave and REM stages, the hippocampus replays technical concepts and algorithms encoded during daytime study, permanently storing them in the neocortex. Pulling an all-nighter reduces cognitive retention by up to 40%.

#### Practical Hostel Sleep Protocol
* **Light Anchoring**: Within 30 minutes of waking up, step outside into morning sunlight for 5-10 minutes. This calibrates your suprachiasmatic nucleus (circadian clock).
* **The 90-Minute Caffeine Curfew**: Avoid caffeinated energy drinks, coffee, or high-sugar chai after 4:00 PM; caffeine has an average quarter-life of 10 to 12 hours in the body.
* **Hostel Noise Management**: Use low-profile silicone earplugs or run a local white/brown noise app on your phone to mask corridor banter.
* **Visual Sunset**: Switch your laptop and smartphone displays to warm Night Light mode at 9:00 PM to prevent blue light from suppressing melatonin release.`,
    },
    {
      title: "Navigating Mental Health & Therapy in India: Costs, Confidentiality, & What to Expect",
      slug: "therapy-in-india-guide",
      category: "Therapy Guide",
      summary: "Demystifying psychotherapy in India: difference between psychiatrists and psychologists, student discounts, and patient privacy rights.",
      author: "Licensed Clinical Psychologist",
      readTimeMinutes: 5,
      tags: "Therapy, Psychology, India, Confidentiality, Student Budget",
      published: true,
      content: `### Demystifying Mental Healthcare in India

Taking the first step to consult a mental health practitioner can feel daunting, especially due to lingering societal taboos. Understanding the landscape empowers you to make informed, safe choices.

#### Psychiatrist vs. Clinical Psychologist vs. Counselor
* **Psychiatrist**: An MBBS doctor with MD/DNB in Psychiatry. Diagnoses medical/mental disorders and prescribes medications.
* **Clinical Psychologist**: Holds an M.Phil or Psy.D in Clinical Psychology recognized by the Rehabilitation Council of India (RCI). Administers standardized psychological testing and conducts psychotherapy.
* **Counseling Psychologist / Counselor**: Holds a Master’s in Psychology/Counseling. Specializes in developmental stress, relationship difficulties, and coping strategies.

#### Confidentiality & Ethics
Under the Indian Mental Healthcare Act (MHCA 2017), your right to privacy is legally protected. Therapists cannot disclose your conversations to university administrations, parents, or employers unless there is an imminent, life-threatening risk to yourself or someone else.

#### Student-Friendly & Subsidized Options
* **Govt & Premier Institutions**: Centers like NIMHANS (Bengaluru) offer outpatient consultations for nominal OPD card fees (Rs 20 to Rs 50).
* **Tele-MANAS**: Completely free 24/7 counseling via phone (Dial 14416).
* **Sliding Scale NGOs**: Platforms like iCALL (TISS) and various psychological collectives offer sliding-scale fees starting from Rs 200 - Rs 500 per session.`,
    },
    {
      title: "Supporting a Peer in Crisis: Practical Action Steps & De-Escalation",
      slug: "supporting-peer-in-crisis",
      category: "Crisis Intervention",
      summary: "How to recognize warning signs of psychological distress in friends, classmates, or roommates and guide them safely to support.",
      author: "Crisis Response Taskforce",
      readTimeMinutes: 4,
      tags: "Peer Support, Crisis, Suicide Prevention, Active Listening",
      published: true,
      content: `### When a Classmate is Silently Struggling

In college campuses, friends are frequently the very first to notice behavioral shifts before faculties or families. Learning how to be an empathetic first responder can save a life.

#### Warning Signs to Observe
* Sudden withdrawal from WhatsApp groups, classes, or meal times.
* Drastic changes in grooming, hygiene, or sleep routines.
* Giving away prized possessions, saying goodbye subtly, or posting hopeless notes online.
* Increased alcohol or substance consumption.

#### The L.I.S.T.E.N. Protocol
1. **L - Look & Notice**: Pick a private, quiet setting without distractions.
2. **I - Inquire Directly**: "I've noticed you've seemed exhausted and quiet lately. How are you really doing?"
3. **S - Suspend Advice**: Do not say "Cheer up", "Look at the bright side", or "Everyone has exam stress". Validate their pain: "I hear how heavy this feels right now."
4. **T - Take It Seriously**: If they mention self-harm or ending their life, never promise to keep it a secret.
5. **E - Encourage Helpline Connection**: Dial 14416 (Tele-MANAS) or 080-46110007 together on speakerphone.
6. **N - Never Leave Them Alone**: If someone is in immediate danger, stay with them until professional medical support arrives.`,
    },
    {
      title: "Overcoming Imposter Syndrome: Embracing Growth in Competitive Technical Environments",
      slug: "overcoming-imposter-syndrome",
      category: "Academic Stress",
      summary: "Why high-achieving STEM students often feel like frauds, and how to rewrite your internal self-talk.",
      author: "Student Wellness Counselor",
      readTimeMinutes: 3,
      tags: "Imposter Syndrome, Self-Compassion, Engineering, Confidence",
      published: true,
      content: `### The 'I Just Got Lucky' Paradox

Do you ever feel that your academic achievements, coding hackathon wins, or job offers were just flukes? Imposter syndrome affects over 70% of university students at some point in their careers.

#### Root Drivers in Tech Culture
* **Comparison with Curated Highlights**: Looking at classmates' LinkedIn announcements or GitHub green commit streaks creates a false baseline of perfection.
* **The Illusion of Effortless Competence**: Believing that if a coding concept or math theorem is hard for you, you must not be 'naturally talented'.

#### Grounding Truths
* **Competence is Built Through Confusion**: Confusion is the physiological state of neuroplasticity; your brain is actively building synaptic pathways.
* **Keep an Evidence Log**: Maintain a digital or paper folder of positive feedback, solved bugs, and completed projects. Refer back to it when self-doubt flares.
* **You Deserve Your Seat**: You earned your admission, your degree progress, and your opportunities through your own dedication and resilience.`,
    },
  ];

  for (const item of articles) {
    await prisma.psychoEducationResource.create({
      data: item,
    });
  }

  // 4. Seed Clinical Users (Admin & Verified Staff Doctors)
  console.log("Seeding clinical administrative users and verified staff doctors...");

  const admin = await prisma.clinicalUser.create({
    data: {
      email: "admin@lunarhaven.org",
      passwordHash: seedHashPassword("AdminPassword@123"),
      name: "Dr. Ramesh Rao",
      role: "ADMIN",
      specialization: "Chief of Clinical Operations & Safety Director",
      licenseNumber: "KMC-A-10294",
      hospital: "State Mental Health Authority / NIMHANS",
      phone: "+91 98450 11223",
      bio: "Board-certified psychiatrist with over 22 years of clinical governance and emergency crisis triage experience.",
      availableHours: "Mon - Sat: 08:00 AM - 08:00 PM IST",
      isAcceptingPatients: true,
      isActive: true,
      securityScore: 0.98,
    },
  });

  const doctor1 = await prisma.clinicalUser.create({
    data: {
      email: "doctor.ananya@lunarhaven.org",
      passwordHash: seedHashPassword("DoctorPassword@123"),
      name: "Dr. Ananya Sharma, MD",
      role: "DOCTOR",
      specialization: "Consultant Child & Youth Psychiatrist",
      licenseNumber: "KMC-PSY-48192",
      hospital: "NIMHANS Youth Crisis Unit, Bengaluru",
      phone: "+91 98450 33445",
      bio: "Specialist in youth depression, exam panic, and somatic distress. Fluent in English, Kannada, and Hindi.",
      availableHours: "Mon - Sat: 10:00 AM - 05:00 PM IST",
      isAcceptingPatients: true,
      isActive: true,
      securityScore: 0.95,
    },
  });

  const doctor2 = await prisma.clinicalUser.create({
    data: {
      email: "doctor.vikram@lunarhaven.org",
      passwordHash: seedHashPassword("DoctorPassword@123"),
      name: "Dr. Vikram Hegde, M.Phil",
      role: "DOCTOR",
      specialization: "Student Stress & Cognitive Behavioral Psychologist",
      licenseNumber: "RCI-CR-92014",
      hospital: "VTU Student Counseling Center, Belagavi",
      phone: "+91 98450 77889",
      bio: "Cognitive Behavioral Therapy (CBT) practitioner specializing in university placement stress, sleep hygiene, and panic de-escalation. Fluent in Kannada and English.",
      availableHours: "Mon - Fri: 09:00 AM - 06:00 PM IST",
      isAcceptingPatients: true,
      isActive: true,
      securityScore: 0.92,
    },
  });

  console.log("Database initialized cleanly with verified helplines, psychoeducation, and clinical staff.");
  console.log("All dummy patient profiles, mock mood logs, and test assessments removed for production deployment.");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
