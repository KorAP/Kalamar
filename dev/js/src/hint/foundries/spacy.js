define(["hint/foundries", "hint/foundries/stts", "hint/foundries/upos", "hint/foundries/umorpho"], function (ah, sttsArray, uposArray, morpho) {
  ah["-"].push(
    ["spaCy", "spacy/", "Dependency, Lemma, Morphology, Part-of-Speech, UPOS"]
  );

  ah["spacy/"] = [
    ["Dependency", "d="],
    ["Lemma", "l="],
    ["Morphology", "m="],
    ["Part-of-Speech", "p="],
    ["UPOS", "u="]
  ];

  // Parser labels of the German spaCy pipelines (de_core_news_*),
  // following the TIGER scheme (see spaCy's spacy/glossary.py).
  ah["spacy/d="] = [
    ["ROOT", "Root of the dependency tree"],
    ["ac", "Adpositional case marker"],
    ["adc", "Component of an adjective"],
    ["ag", "Genitive attribute"],
    ["ams", "Measure argument of an adjective"],
    ["app", "Apposition"],
    ["avc", "Component of an adverbial phrase"],
    ["cc", "Complement of a comparative"],
    ["cd", "Coordinating conjunction"],
    ["cj", "Conjunct"],
    ["cm", "Marker of comparison"],
    ["cp", "Complementizer"],
    ["cvc", "Collocational verb construction (Funktionsverbgefüge)"],
    ["da", "Dative object"],
    ["dep", "Unspecified dependency"],
    ["dm", "Discourse marker"],
    ["ep", "Expletive es"],
    ["ju", "Junctor"],
    ["mnr", "Postnominal modifier"],
    ["mo", "Modifier"],
    ["ng", "Negation"],
    ["nk", "Noun kernel element"],
    ["nmc", "Component of a numeral"],
    ["oa", "Accusative object (direct object)"],
    ["oc", "Clausal object"],
    ["og", "Genitive object"],
    ["op", "Prepositional object"],
    ["par", "Parenthetical element"],
    ["pd", "Predicate"],
    ["pg", "Phrasal genitive (von-phrase)"],
    ["ph", "Placeholder"],
    ["pm", "Morphological particle"],
    ["pnc", "Component of a proper name"],
    ["punct", "Punctuation"],
    ["rc", "Relative clause"],
    ["re", "Repeated element"],
    ["rs", "Reported speech"],
    ["sb", "Subject"],
    ["sbp", "Passivized subject"],
    ["svp", "Separable verb prefix"],
    ["uc", "Part of a unit"],
    ["vo", "Vocative"]
  ].map(([label, desc]) => [label, label + " ", desc]);

  ah["spacy/p="] = sttsArray;
  ah["spacy/u="] = uposArray;

  // Use shared morphological features
  ah["spacy/m="] = morpho.categories;

  ah["spacy/m=abbr:"] = morpho.abbr;
  ah["spacy/m=adptype:"] = morpho.adptype;
  ah["spacy/m=animacy:"] = morpho.animacy;
  ah["spacy/m=aspect:"] = morpho.aspect;
  ah["spacy/m=case:"] = morpho.case;
  ah["spacy/m=conjtype:"] = morpho.conjtype;
  ah["spacy/m=definite:"] = morpho.definite;
  ah["spacy/m=degree:"] = morpho.degree;
  ah["spacy/m=foreign:"] = morpho.foreign;
  ah["spacy/m=gender:"] = morpho.gender;
  ah["spacy/m=hyph:"] = morpho.hyph;
  ah["spacy/m=mood:"] = morpho.mood;
  ah["spacy/m=number:"] = morpho.number;
  ah["spacy/m=numtype:"] = morpho.numtype;
  ah["spacy/m=parttype:"] = morpho.parttype;
  ah["spacy/m=person:"] = morpho.person;
  ah["spacy/m=polarity:"] = morpho.polarity;
  ah["spacy/m=poss:"] = morpho.poss;
  ah["spacy/m=prontype:"] = morpho.prontype;
  ah["spacy/m=puncttype:"] = morpho.puncttype;
  ah["spacy/m=reflex:"] = morpho.reflex;
  ah["spacy/m=tense:"] = morpho.tense;
  ah["spacy/m=typo:"] = morpho.typo;
  ah["spacy/m=variant:"] = morpho.variant;
  ah["spacy/m=verbform:"] = morpho.verbform;
  ah["spacy/m=verbtype:"] = morpho.verbtype;
});
