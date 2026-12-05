define(["hint/foundries"], function (ah) {
  ah["-"].push(
    ["Malt", "malt/", "Dependency"]
  );

  ah["malt/"] = [
    ["Dependency", "d="]
  ];

  // German CDG labels; see Foth et al. (2014), section 2.2:
  // https://aclanthology.org/L14-1666/
  // The two lower-case labels are retained from the German Malt model.
  ah["malt/d="] = [
    ["-PUNCT-", "Punctuation"],
    ["-UNKNOWN-", "Unspecified dependency"],
    ["ADV", "Adverbial modifier"],
    ["APP", "Apposition"],
    ["ATTR", "Attributive modifier of a noun"],
    ["AUX", "Verb in an auxiliary construction"],
    ["AVZ", "Separable verb particle"],
    ["CJ", "Conjunct dependent on a conjunction"],
    ["DET", "Determiner"],
    ["EXPL", "Expletive es"],
    ["GMOD", "Genitive attribute"],
    ["GRAD", "Measure or degree expression"],
    ["KOM", "Comparison marker (als, wie)"],
    ["KON", "Coordination link"],
    ["KONJ", "Subordinating conjunction"],
    ["NEB", "Subordinate clause"],
    ["OBJA", "Accusative object (direct object)"],
    ["OBJC", "Finite object clause"],
    ["OBJD", "Dative object"],
    ["OBJG", "Genitive object"],
    ["OBJI", "Infinitival object clause"],
    ["OBJP", "Prepositional object"],
    ["PAR", "Parenthetical clause"],
    ["PART", "Infinitival particle or second part of a circumposition"],
    ["PN", "Complement of a preposition or postposition"],
    ["PP", "Prepositional phrase (adjunct)"],
    ["PRED", "Predicative complement"],
    ["REL", "Relative clause"],
    ["ROOT", "Root of the dependency tree"],
    ["S", "Root of a sentence or fragment"],
    ["SUBJ", "Subject"],
    ["SUBJC", "Subject clause"],
    ["ZEIT", "Temporal expression without a preposition"],
    ["gmod-app", "Genitive modifier or apposition (legacy label)"],
    ["koord", "Coordination (legacy label)"]
  ].map(([label, desc]) => [label, label + " ", desc]);
});
