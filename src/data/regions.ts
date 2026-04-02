export type BrainRegion = {
  id: string;
  name: string;
  subtitle: string;
  hemisphere: "left" | "right" | "both" | "subcortical";
  color: string;
  colorRgb: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  content: {
    location: string;
    functions: string[];
    description: string;
    funFact: string;
  };
};

function hexToRgb(hex: string): [number, number, number] {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return [r, g, b];
}

export const REGIONS: BrainRegion[] = [
  {
    id: "prefrontal-cortex",
    name: "Prefrontal Cortex",
    subtitle: "The Executive Centre",
    hemisphere: "both",
    color: "#4A90D9",
    colorRgb: hexToRgb("#4A90D9"),
    cameraPosition: [0, 10, 60],
    cameraTarget: [0, 5, 0],
    content: {
      location:
        "Located at the very front of the brain, just behind the forehead. It spans both hemispheres and is the largest region of the frontal lobe.",
      functions: [
        "Decision-making and planning",
        "Working memory and attention",
        "Personality expression",
        "Impulse control and social behaviour",
        "Abstract thinking and reasoning",
      ],
      description:
        "The prefrontal cortex is often called the CEO of the brain. It is the last region to fully mature — not completing development until around age 25 — and it is what makes us distinctly human. This region orchestrates our most complex cognitive abilities: weighing options, planning for the future, and regulating our emotions.\n\nWhen you resist the urge to check your phone during a conversation, or when you weigh the pros and cons of a major life decision, your prefrontal cortex is hard at work. It acts as a sophisticated filter, helping you prioritise relevant information while suppressing distracting impulses.\n\nDamage to this area can profoundly alter personality and judgement. The famous case of Phineas Gage in 1848, who survived an iron rod through his prefrontal cortex, demonstrated how critical this region is for social behaviour — he went from a responsible worker to an impulsive, unreliable man.",
      funFact:
        "Your prefrontal cortex is not fully developed until your mid-twenties, which is why car rental companies charge extra for drivers under 25 — they are literally still building their decision-making hardware.",
    },
  },
  {
    id: "motor-cortex",
    name: "Motor Cortex",
    subtitle: "The Movement Commander",
    hemisphere: "both",
    color: "#E74C3C",
    colorRgb: hexToRgb("#E74C3C"),
    cameraPosition: [0, 45, 35],
    cameraTarget: [0, 10, 0],
    content: {
      location:
        "A strip of cortex running from ear to ear across the top of the brain, just in front of the central sulcus. It sits at the rear edge of the frontal lobe.",
      functions: [
        "Voluntary movement of all body parts",
        "Fine motor control (writing, typing)",
        "Motor planning and coordination",
        "Learning new physical skills",
        "Controlling muscle force and timing",
      ],
      description:
        "The motor cortex is your body's command centre for movement. Every voluntary action — from typing a message to performing a backflip — begins here as an electrical signal that travels down through the spinal cord to your muscles.\n\nOne of the most remarkable features of the motor cortex is its topographic organisation, known as the motor homunculus. Each part of the body is mapped to a specific area of the motor cortex, but the amount of cortical space devoted to each body part is not proportional to its physical size. Instead, it reflects the precision and complexity of movements that part performs. Your hands and lips, which perform incredibly precise movements, occupy far more cortical territory than your entire trunk.\n\nThe left motor cortex controls the right side of the body, and vice versa. This contralateral organisation means that a stroke affecting the left motor cortex will impair movement on the right side of the body.",
      funFact:
        "If you could see a map of your motor cortex, your hands would appear enormous and your back would be tiny. The brain dedicates more space to body parts that need fine control — your tongue alone takes up nearly as much cortical area as your entire leg.",
    },
  },
  {
    id: "somatosensory-cortex",
    name: "Somatosensory Cortex",
    subtitle: "The Body's Map",
    hemisphere: "both",
    color: "#E67E22",
    colorRgb: hexToRgb("#E67E22"),
    cameraPosition: [0, 40, 30],
    cameraTarget: [0, 8, -5],
    content: {
      location:
        "A strip running parallel to the motor cortex, just behind the central sulcus. It forms the front edge of the parietal lobe, spanning from ear to ear across the top of the brain.",
      functions: [
        "Processing touch, pressure, and vibration",
        "Temperature and pain perception",
        "Body position awareness (proprioception)",
        "Texture discrimination",
        "Spatial awareness of the body",
      ],
      description:
        "The somatosensory cortex is your brain's touch centre — the region responsible for processing every physical sensation your body experiences. Like the motor cortex next door, it features a topographic map of the body called the sensory homunculus, where different areas process sensations from different body parts.\n\nThe amount of cortex dedicated to each body part reflects its sensitivity, not its size. Your fingertips, lips, and tongue — the most touch-sensitive parts of your body — have disproportionately large representations. This is why you can read Braille with your fingers but not with your elbow, and why a tiny crumb on your lip feels enormous.\n\nThis region does not just passively receive signals. It actively interprets them, combining information about pressure, temperature, vibration, and body position to create your rich sense of physical experience. It is what allows you to reach into your pocket and identify a key by touch alone.",
      funFact:
        "Your fingertips can detect a bump just 0.01 millimetres high — roughly one-seventh the width of a human hair. This extraordinary sensitivity is reflected in the huge area of somatosensory cortex dedicated to processing finger sensations.",
    },
  },
  {
    id: "brocas-area",
    name: "Broca's Area",
    subtitle: "The Speech Producer",
    hemisphere: "left",
    color: "#1ABC9C",
    colorRgb: hexToRgb("#1ABC9C"),
    cameraPosition: [-45, 10, 40],
    cameraTarget: [-10, 0, 0],
    content: {
      location:
        "Located in the left frontal lobe, specifically in the inferior frontal gyrus (pars opercularis and pars triangularis). Sits just above and forward of the left ear.",
      functions: [
        "Speech production and articulation",
        "Grammar and sentence construction",
        "Language-related motor planning",
        "Verbal working memory",
        "Processing complex syntax",
      ],
      description:
        "Broca's area is the brain's speech production centre, named after French physician Paul Broca, who identified it in 1861. This region transforms your thoughts and intentions into the precise motor sequences needed for fluent speech — coordinating over 100 muscles in your lips, tongue, jaw, larynx, and respiratory system.\n\nBut Broca's area does far more than just move muscles. It is deeply involved in grammar and syntax — the structural rules that turn words into meaningful sentences. When you correctly say \"the dog chased the cat\" instead of producing a jumble of words, Broca's area is organising that structure.\n\nDamage to Broca's area causes a condition called Broca's aphasia, where patients understand language perfectly but struggle to produce it. Their speech becomes telegraphic — short, effortful phrases stripped of grammar words. A patient might say \"Walk... dog... park\" instead of \"I walked the dog to the park.\" They know exactly what they want to say; they just cannot get the words out properly.",
      funFact:
        "Broca's area is almost always on the left side of the brain — even in about 70% of left-handed people. This left-hemisphere dominance for language is one of the most consistent asymmetries in the human brain.",
    },
  },
  {
    id: "wernickes-area",
    name: "Wernicke's Area",
    subtitle: "The Language Interpreter",
    hemisphere: "left",
    color: "#9B59B6",
    colorRgb: hexToRgb("#9B59B6"),
    cameraPosition: [-50, 5, 15],
    cameraTarget: [-10, 0, -5],
    content: {
      location:
        "Located in the left temporal and parietal lobes, at the junction of the superior temporal gyrus and the supramarginal gyrus. Sits roughly behind and above the left ear.",
      functions: [
        "Language comprehension",
        "Semantic processing (word meaning)",
        "Connecting sounds to meaning",
        "Reading comprehension",
        "Selecting appropriate words for speech",
      ],
      description:
        "Wernicke's area is the brain's language comprehension centre, identified by German neurologist Carl Wernicke in 1874. While Broca's area handles the production of speech, Wernicke's area is responsible for understanding it — decoding the sounds that enter your ears into meaningful words, phrases, and ideas.\n\nThis region acts as a sophisticated translation engine, linking sounds to their stored meanings. When you hear the word \"ocean,\" Wernicke's area rapidly connects that sound pattern to your rich mental concept of oceans — the sight, the sound of waves, the smell of salt air, the feeling of sand underfoot.\n\nDamage to Wernicke's area produces a condition called Wernicke's aphasia, which is in many ways the mirror image of Broca's aphasia. Patients speak fluently and with perfect grammar, but their words make no sense. They might produce perfectly grammatical sentences filled with wrong or made-up words — and be completely unaware that they are not making sense. This reveals something profound: producing language and understanding it are fundamentally different processes handled by different brain circuits.",
      funFact:
        "A thick bundle of nerve fibres called the arcuate fasciculus connects Wernicke's area to Broca's area. When you repeat a word you have just heard, the signal travels from your ears to Wernicke's area (comprehension), along this bridge to Broca's area (production), and then out to your mouth — all in less than a quarter of a second.",
    },
  },
  {
    id: "visual-cortex",
    name: "Visual Cortex",
    subtitle: "The Mind's Eye",
    hemisphere: "both",
    color: "#F1C40F",
    colorRgb: hexToRgb("#F1C40F"),
    cameraPosition: [0, 10, -55],
    cameraTarget: [0, 5, 0],
    content: {
      location:
        "Located at the very back of the brain in the occipital lobe. The primary visual cortex (V1) sits along the calcarine sulcus, with higher visual areas surrounding it.",
      functions: [
        "Processing visual information from the eyes",
        "Edge detection and contrast",
        "Colour perception",
        "Motion detection",
        "Object and face recognition (in higher areas)",
      ],
      description:
        "The visual cortex is your brain's image processor, transforming the light that enters your eyes into the rich visual world you experience. Despite being located at the very back of your head — as far from your eyes as possible — it is the largest sensory area in the brain, reflecting just how much of our cognition is devoted to vision.\n\nVisual processing is hierarchical and extraordinarily sophisticated. The primary visual cortex (V1) first detects basic features like edges, lines, and contrast. This information then flows forward through a cascade of increasingly complex processing areas: V2 processes contours and textures, V4 handles colour, and V5/MT specialises in motion. By the time visual information reaches the temporal lobe, your brain can recognise faces, read words, and identify objects.\n\nRemarkably, the visual cortex contains a precise map of your visual field — the left visual cortex processes what you see on the right, and vice versa. This retinotopic map is so precise that neuroscientists can use brain scanning to reconstruct rough images of what a person is looking at.",
      funFact:
        "About 30% of your entire cerebral cortex is involved in visual processing — more than all your other senses combined. Humans are profoundly visual creatures: we process images 60,000 times faster than text.",
    },
  },
  {
    id: "auditory-cortex",
    name: "Auditory Cortex",
    subtitle: "The Sound Processor",
    hemisphere: "both",
    color: "#E91E90",
    colorRgb: hexToRgb("#E91E90"),
    cameraPosition: [-50, 0, 20],
    cameraTarget: [0, 0, 0],
    content: {
      location:
        "Located in the temporal lobe, along the superior temporal gyrus. The primary auditory cortex (A1) sits within the lateral sulcus, partially hidden on the upper surface of the temporal lobe.",
      functions: [
        "Processing sounds and speech",
        "Pitch and tone discrimination",
        "Sound localisation (where is that noise?)",
        "Musical perception",
        "Filtering important sounds from background noise",
      ],
      description:
        "The auditory cortex is your brain's sound processing centre, converting the vibrations that reach your eardrums into the rich world of sound you experience — from speech and music to the rustling of leaves and the honking of a car horn.\n\nLike the visual cortex, the auditory cortex is organised topographically. It contains a tonotopic map, where different frequencies of sound are processed by different neural populations arranged in an orderly gradient from low to high pitch. This is why, when you hear an orchestra, your brain can simultaneously and effortlessly separate the deep notes of the cello from the high notes of the violin.\n\nOne of the most impressive feats of the auditory cortex is the cocktail party effect — the ability to focus on one voice in a noisy room while simultaneously monitoring background sounds for anything important, like your own name being spoken. This requires incredibly sophisticated real-time processing that no artificial system has fully replicated.",
      funFact:
        "Your auditory cortex can distinguish two sounds that are only 5 microseconds apart — that is five millionths of a second. This incredible temporal precision is what allows you to tell whether a sound came from your left or your right, based purely on the tiny difference in arrival time at each ear.",
    },
  },
  {
    id: "hippocampus",
    name: "Hippocampus",
    subtitle: "The Memory Maker",
    hemisphere: "both",
    color: "#2ECC71",
    colorRgb: hexToRgb("#2ECC71"),
    cameraPosition: [-40, -10, 20],
    cameraTarget: [0, -5, 0],
    content: {
      location:
        "A seahorse-shaped structure buried deep within the medial temporal lobe, one in each hemisphere. It is part of the limbic system and sits adjacent to the amygdala.",
      functions: [
        "Forming new long-term memories",
        "Spatial navigation and mental maps",
        "Consolidating short-term to long-term memory",
        "Contextual and episodic memory",
        "Pattern separation (distinguishing similar memories)",
      ],
      description:
        "The hippocampus is your brain's memory gateway — the critical structure that allows you to form new lasting memories. Named for its resemblance to a seahorse (hippokampos in Greek), this small curved structure punches far above its weight in importance.\n\nEvery new explicit memory you form — a name, a fact, an experience — passes through the hippocampus before being stored more permanently across the cortex. It acts like a librarian, indexing new memories and linking them to existing knowledge. During sleep, the hippocampus replays the day's experiences, gradually transferring memories to long-term cortical storage.\n\nThe hippocampus is also your internal GPS. London taxi drivers, who must memorise the city's 25,000 streets, have measurably larger hippocampi than average. This dual role in memory and navigation is deeply connected — our ability to remember events is intimately tied to our sense of place. When you recall a memory, you often first remember where you were.",
      funFact:
        "The hippocampus is one of only two brain regions where new neurons continue to grow throughout adult life (a process called neurogenesis). Exercise is one of the most powerful stimulators of hippocampal neurogenesis — a 30-minute jog can literally help you grow new brain cells for memory.",
    },
  },
  {
    id: "amygdala",
    name: "Amygdala",
    subtitle: "The Emotion Engine",
    hemisphere: "both",
    color: "#C0392B",
    colorRgb: hexToRgb("#C0392B"),
    cameraPosition: [-40, -15, 30],
    cameraTarget: [0, -5, 0],
    content: {
      location:
        "An almond-shaped cluster of nuclei deep within the medial temporal lobe, just in front of the hippocampus. One in each hemisphere, positioned roughly behind the eyes.",
      functions: [
        "Processing fear and threat detection",
        "Emotional memory formation",
        "Fight-or-flight response activation",
        "Social and emotional evaluation",
        "Attaching emotional significance to experiences",
      ],
      description:
        "The amygdala is your brain's emotional alarm system — a rapid-response centre that evaluates everything you encounter for potential threats and emotional significance. Named for its almond shape (amygdale in Greek), this small but mighty structure can hijack your entire nervous system in an instant.\n\nWhen you encounter something potentially dangerous, the amygdala can trigger a fear response before your conscious mind even knows what is happening. This \"low road\" pathway sends sensory information directly to the amygdala, bypassing the cortex entirely. It is why you jump at a sudden loud noise before you have time to think about it — and why that split second can save your life.\n\nBut the amygdala is not just about fear. It stamps emotional tags onto your experiences, telling the hippocampus which memories are important enough to keep. This is why emotional events are remembered so vividly — the amygdala ensures they get priority storage. It also plays a crucial role in social cognition, helping you read facial expressions and gauge the emotional states of others.",
      funFact:
        "The amygdala can process a fearful face in as little as 33 milliseconds — faster than you can consciously perceive it. Brain scanning studies have shown amygdala activation to fearful faces even when participants report seeing nothing at all, revealing an unconscious threat-detection system running beneath your awareness.",
    },
  },
  {
    id: "cerebellum",
    name: "Cerebellum",
    subtitle: "The Coordination Master",
    hemisphere: "both",
    color: "#00BCD4",
    colorRgb: hexToRgb("#00BCD4"),
    cameraPosition: [0, -25, -45],
    cameraTarget: [0, -10, -10],
    content: {
      location:
        "A fist-sized structure at the base of the brain, behind the brain stem and below the occipital lobe. Despite its small size, it contains more neurons than the rest of the brain combined.",
      functions: [
        "Balance and posture",
        "Coordination of voluntary movements",
        "Motor learning (riding a bike, playing piano)",
        "Timing and rhythm",
        "Fine-tuning of speech and eye movements",
      ],
      description:
        "The cerebellum — Latin for \"little brain\" — is a densely packed powerhouse sitting at the base of your skull. Though it makes up only about 10% of the brain's volume, it contains roughly 50% of all the brain's neurons, packed into its tightly folded surface.\n\nThe cerebellum's primary job is to make your movements smooth, coordinated, and precise. It receives a constant stream of information about your body's position and intended movements, then calculates the adjustments needed to execute those movements accurately. Without it, reaching for a cup of coffee would be a jerky, inaccurate affair — a condition called ataxia that is seen when the cerebellum is damaged.\n\nBeyond movement, neuroscientists have discovered that the cerebellum contributes to cognitive functions including language processing, attention, and emotional regulation. It seems to act as a general-purpose prediction and timing engine — fine-tuning not just physical movements, but thoughts and social responses as well.",
      funFact:
        "The cerebellum contains about 50 billion neurons — more than the rest of the brain combined. If you could unfold its tightly packed surface, it would stretch out to roughly 80% the surface area of the entire cerebral cortex, all crammed into a structure the size of your fist.",
    },
  },
  {
    id: "brain-stem",
    name: "Brain Stem",
    subtitle: "The Life Support System",
    hemisphere: "subcortical",
    color: "#795548",
    colorRgb: hexToRgb("#795548"),
    cameraPosition: [35, -20, 25],
    cameraTarget: [0, -15, 0],
    content: {
      location:
        "The stalk-like structure at the base of the brain, connecting the cerebrum to the spinal cord. It includes the midbrain, pons, and medulla oblongata.",
      functions: [
        "Controlling heart rate and breathing",
        "Regulating sleep and wakefulness",
        "Relaying signals between brain and body",
        "Controlling reflexes (coughing, swallowing)",
        "Managing blood pressure and digestion",
      ],
      description:
        "The brain stem is the most ancient and essential part of your brain — the life support system that keeps you alive without you ever having to think about it. Every heartbeat, every breath, every moment of consciousness depends on this unassuming stalk connecting your brain to your spinal cord.\n\nThe brain stem consists of three parts, each with critical functions. The medulla oblongata, at the bottom, controls your heart rate, breathing, and blood pressure — the vital functions that cannot be interrupted even for a moment. The pons, in the middle, helps coordinate movement and plays a key role in sleep, particularly in generating dreams during REM sleep. The midbrain, at the top, processes visual and auditory reflexes and contains the substantia nigra, whose dopamine-producing neurons are damaged in Parkinson's disease.\n\nThe brain stem is also the great relay station of the nervous system. Nearly every signal travelling between your brain and body passes through it. The reticular formation, a network of neurons running through its core, acts as the brain's master switch for consciousness — keeping you alert and awake, or allowing you to drift into sleep.",
      funFact:
        "The brain stem is so essential to life that \"brain death\" is legally defined as the permanent loss of brain stem function. A person can survive with severe damage to the cerebral cortex, but brain stem failure means the end of breathing, heartbeat, and consciousness.",
    },
  },
];

export const REGION_MAP: Record<string, BrainRegion> = Object.fromEntries(
  REGIONS.map((r) => [r.id, r])
);

export const DEFAULT_COLOR_RGB: [number, number, number] = [0.78, 0.78, 0.78]; // #c8c8c8
export const DIMMED_MULTIPLIER = 0.3;
export const HOVER_INTENSITY = 0.6;

/** Tour order: evolutionary importance, front-to-back */
export const TOUR_ORDER: string[] = [
  "prefrontal-cortex",
  "brocas-area",
  "wernickes-area",
  "motor-cortex",
  "somatosensory-cortex",
  "visual-cortex",
  "auditory-cortex",
  "hippocampus",
  "amygdala",
  "cerebellum",
  "brain-stem",
];
