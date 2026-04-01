export const script =[
    {
        /// CLICK 1: Fushigi stalling.
        type: "text",
        speaker: "Fushigi",
        event: "begin_dialogue",
        text: [{ string: ". . .", highlight: false, speed: 1000 },]
    },
    {
        /// CLICK 2: Maverick initiating productivity.
        type: "text",
        speaker: "Maverick",
        layer: "conscious",
        text: "However long you decide to stall, you're not going to do any better on this. You may as well start.",
    },
    {
        /// CLICK 3: Fushigi starting.
        type: "text",
        speaker: "Fushigi",
        event: "show_problem_statement",
        text: "Okay.",
    },
    {
        /// CLICK 4: False Problem.
        type: "text",
        speaker: "Kairos",
        event: "salt_show_false_problem1",
        text:[
            "Input signal, ",
            { string: "R", highlight: true, speed: 80 },
            ", enters the positive terminal of ",
            { string: " Summing Junction 1", highlight: true, speed: 80 },
            ". Summoning Junction 1 outputs ",
            { string: "signal E₁", highlight: true, speed: 80 },
            ".",
        ]
    },
    {
        /// CLICK 5: False Problem.
        type: "text",
        speaker: "Fushigi",
        text: [
            "Signal E₁ . . . ? Oh, it just means that there's a signal from E₁.",
            { string: "", highlight: true, trigger: "salt_whack_copy_E", speed: 80 },
            " Cool, thanks.",
        ]
    },
    {
        /// CLICK 6: False Problem.
        type: "text",
        speaker: "Kairos",
        event: "salt_show_false_problem1",
        text:[
            "... ",
            { string: "Summing Junction 1", highlight: true, speed: 80 },
            " outputs ",
            { string: "signal E₁", highlight: true, speed: 80 },
            ". E₁ enters ",
            { string: "Block A", highlight: true, speed: 80 },
            ", of ",
            { string: "Gain K", highlight: true, speed: 80 },
            ". The output is,",
        ]
    },
];