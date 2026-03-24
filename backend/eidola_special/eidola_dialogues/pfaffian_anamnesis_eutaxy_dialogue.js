export const script =[

    { // CLICK 001: Start screen fades out, Strife window eye flutter open on problem statement.
        type: "sequence",
        name: "introSequence",
    },

    { // CLICK 002: Strife window lowers to make way for Fushigi's first observation via dialogue box.
        type: "text",
        speaker: "Fushigi",
        event: "dialogue_exists",
        text: "Last one, and then I'm fuckin' *done*",
    },

    { // CLICK 003: Kairos reviews problem, highlighted words become Salt visuals, pushes Strife window aside.
        type: "text",
        speaker: "Kairos",
        layer: "conscious",
        event: "spawnSaltVisual", // Pushes Strife aside BEFORE typing begins
        text:[
            { string: "Air", highlight: true, trigger: "salt_show_air"},
            " undergoes a ",
            { string: "polytropic process", highlight: true, trigger: "salt_show_polytropicProcess" },
            " in a ",
            { string: "piston-cylinder assembly", highlight: true, trigger: "salt_show_pistonCylinder" },
            " from ", // Pressure is U+01A4,
            { string: "Ƥ₁ = 2 bar", highlight: true, trigger: "salt_show_P1" },
            ", ",
            { string: "T₁ = 295°K", highlight: true, trigger: "salt_show_T1" },
            " to ",
            { string: "Ƥ₂ = 3 bar", highlight: true, trigger: "salt_show_P2" },
            ". The air is modeled as an ",
            { string: "ideal gas", highlight: true, trigger: "salt_show_idealGas" },
            " and ",
            { string: "kinetic and potential energy effects are negligible", highlight: true, trigger: "salt_show_KEandPE" },
            ". For a ",
            { string: "polytropic exponent of 1.6", highlight: true, trigger: "salt_show_polytopicExponent" }, // n = 1.6 crashes into the n on the polytropic and we get PV^n, with this crash we get the lego minikit sound effect
            ", determine the ",
            { string: "work", highlight: true, trigger: "salt_show_work" },
            " and ",
            { string: "heat transfer", highlight: true, trigger: "salt_show_heatTransfer" },
            ", each in kJ per kg.   . . . ",
        ]
    },

    { // CLICK 004: Kairos corrects problem statement about specific_vars, salt shows demo and corrects cycling vars.
        type: "text",
        speaker: "Kairos",
        layer: "conscious",
        event: "spawnSaltVisual", // Pushes Strife aside BEFORE typing begins
        text: "That's wrong. That's cognitive dissonance regarding dimensional homogeny, these are completely different things. Unprofessional.",
    },

    { // CLICK 005: Rot feels.
        type: "text",
        speaker: "Rot",
        layer: "conscious",
        event: "spawnSaltVisual",
        text: "That's *really* annoying... ",
    },
];